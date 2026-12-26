import { imageFolder } from "@/lib/imageFile";

// ユーザーのアイコン画像を data/avatars に保存する
const folder = imageFolder("avatars");
const maxBytes = 300 * 1024;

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
  if (!base64) return undefined;
  const data = Buffer.from(base64, "base64");
  if (data.length > maxBytes || !(await folder.save(userId, data))) {
    return undefined;
  }
  // 画像を変えたときに古い表示が残らないよう、URLに時刻を付ける
  return `/api/users/${userId}/avatar?v=${Date.now()}`;
};

export const readAvatar = folder.read;
export const deleteAvatar = folder.remove;
