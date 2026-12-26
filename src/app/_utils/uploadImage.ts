const maxSide = 1600; // 長いほうの辺の上限 (px)

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));

// 写真はそのままだと重いので、小さくしてから送る
const shrink = async (file: File): Promise<Blob> => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let blob = await toBlob(canvas, "image/webp");
  // WebP を作れないブラウザでは JPEG にする
  if (blob?.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg");
  if (!blob) throw new Error("画像を変換できませんでした");
  return blob;
};

// 選んだ画像をサーバーに保存して、表示用のURLを返す
export const uploadImage = async (file: File): Promise<string> => {
  const blob = await shrink(file).catch(() => {
    throw new Error(
      `「${file.name}」は読み込めませんでした。JPEG や PNG の画像を選んでください。`,
    );
  });
  const response = await fetch("/api/admin/images", {
    method: "POST",
    headers: { "Content-Type": blob.type },
    body: blob,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? "画像の保存に失敗しました");
  }
  return data.url;
};
