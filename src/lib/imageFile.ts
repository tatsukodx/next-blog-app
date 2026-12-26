import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

// 画像ファイルの読み書き。data フォルダの中に、ID をファイル名にして保存する
export const imageFolder = (name: string) => {
  const directory = path.join(process.cwd(), "data", name);
  // ファイル名に使ってよい ID だけを通す (別の場所のファイルを触らせないため)
  const toPath = (id: string) =>
    /^[\w-]+$/.test(id) ? path.join(directory, id) : null;

  return {
    // 画像でなければ保存せずに false を返す
    save: async (id: string, data: Buffer): Promise<boolean> => {
      const filePath = toPath(id);
      if (!filePath || !typeOf(data)) return false;
      await mkdir(directory, { recursive: true });
      await writeFile(filePath, data);
      return true;
    },
    read: async (id: string) => {
      const filePath = toPath(id);
      if (!filePath) return null;
      try {
        const data = await readFile(filePath);
        const type = typeOf(data);
        return type ? { data, type } : null;
      } catch {
        return null;
      }
    },
    remove: async (id: string) => {
      const filePath = toPath(id);
      if (filePath) await rm(filePath, { force: true }).catch(console.warn);
    },
  };
};

// 先頭のバイトを見て、本当に画像かどうかを確かめる
const typeOf = (data: Buffer): string | null => {
  const text = (start: number, end: number) =>
    data.subarray(start, end).toString("latin1");
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "image/webp";
  if (text(1, 4) === "PNG") return "image/png";
  if (data[0] === 0xff && data[1] === 0xd8) return "image/jpeg";
  return null;
};

// 中身が変わらない画像として返す (URL が変わらない限り、ブラウザが使い回す)
export const imageResponse = ({ data, type }: { data: Buffer; type: string }) =>
  new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
