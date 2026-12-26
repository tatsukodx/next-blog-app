import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

// ユーザーのアイコン画像を data/avatars に保存する
const directory = path.join(process.cwd(), "data", "avatars");
const maxBytes = 300 * 1024;

// ファイル名に使ってよい ID だけを通す (別の場所のファイルを触らせないため)
const toPath = (userId: string) =>
  /^[\w-]+$/.test(userId) ? path.join(directory, userId) : null;

// 先頭のバイトを見て、本当に画像かどうかを確かめる
const typeOf = (data: Buffer): string | null => {
  if (data.subarray(0, 4).toString("latin1") === "RIFF") return "image/webp";
  if (data.subarray(1, 4).toString("latin1") === "PNG") return "image/png";
  if (data[0] === 0xff && data[1] === 0xd8) return "image/jpeg";
  return null;
};

// 画像を保存して、表示用のURLを返す
// null: 画像なし / undefined: 受け取れない画像
export const saveAvatar = async (
  userId: string,
  image: string | null,
  current: string | null | undefined,
): Promise<string | null | undefined> => {
  if (image === null) return null;
  if (image === current) return current; // 変更なし
  const base64 = /^data:image\/(?:webp|png|jpeg);base64,(.+)$/.exec(image)?.[1];
  const filePath = toPath(userId);
  if (!base64 || !filePath) return undefined;
  const data = Buffer.from(base64, "base64");
  if (data.length > maxBytes || !typeOf(data)) return undefined;
  await mkdir(directory, { recursive: true });
  await writeFile(filePath, data);
  // 画像を変えたときに古い表示が残らないよう、URLに時刻を付ける
  return `/api/users/${userId}/avatar?v=${Date.now()}`;
};

export const readAvatar = async (userId: string) => {
  const filePath = toPath(userId);
  if (!filePath) return null;
  try {
    const data = await readFile(filePath);
    const type = typeOf(data);
    return type ? { data, type } : null;
  } catch {
    return null;
  }
};

export const deleteAvatar = async (userId: string) => {
  const filePath = toPath(userId);
  if (filePath) await rm(filePath, { force: true }).catch(console.warn);
};
