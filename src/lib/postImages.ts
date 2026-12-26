// 記事に使う、選んでアップロードした画像。画面と API の両方から使う
// 本文には「![説明](/api/images/ID)」という形で書く

const idPattern = "[0-9a-f]{8}-[0-9a-f-]{27}";
const urlPattern = new RegExp(`^/api/images/${idPattern}$`);
const inContent = String.raw`!\[([^\]\n]*)\]\((/api/images/${idPattern})\)`;

export const isUploadedImage = (url: string): boolean => urlPattern.test(url);

export const imageMark = (url: string, alt = "画像") => `![${alt}](${url})`;

// 本文を「文章」と「画像」に切り分ける。画像の前後の改行は、余白になるので除く
type Part = { text: string } | { url: string; alt: string };

export const splitImages = (content: string): Part[] =>
  content
    .split(new RegExp(String.raw`\n*(${inContent})\n*`, "g"))
    .flatMap((_, i, all): Part[] => {
      // split の結果は [文章, 画像全体, 説明, URL, 文章, ...] の順に並ぶ
      if (i % 4 === 0) return all[i] ? [{ text: all[i] }] : [];
      if (i % 4 === 1) return [{ url: all[i + 2], alt: all[i + 1] }];
      return [];
    });

export const findImages = (content: string) =>
  splitImages(content).flatMap((part) => ("url" in part ? [part.url] : []));

// 画像を、別の文字に置き換える
export const replaceImages = (
  content: string,
  replace: (alt: string) => string,
): string =>
  content.replace(new RegExp(inContent, "g"), (_, alt: string) => replace(alt));
