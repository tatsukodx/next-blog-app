// 本文の中の「#ハッシュタグ」を扱う。画面と API の両方から使う
// 見つけた # は、データベースのカテゴリとして保存する

const word = String.raw`[\p{L}\p{N}_]+(?:[.+-][\p{L}\p{N}_]+)*`;
// 英数字のすぐ後ろ (URL の # など) は数えない
const pattern = new RegExp(`(?<![A-Za-z0-9_&/])[#＃](${word})`, "gu");
const namePattern = new RegExp(`^${word}$`, "u");
const maxPerPost = 10;

// ハッシュタグとして使える名前か (2〜16文字、記号や空白なし、数字だけは不可)
export const isHashtagName = (name: string): boolean =>
  name.length >= 2 &&
  name.length <= 16 &&
  namePattern.test(name) &&
  !/^\d+$/.test(name);

// 本文に書かれているハッシュタグの名前 (重複なし)
export const findHashtags = (text: string): string[] =>
  [...new Set([...text.matchAll(pattern)].map((m) => m[1]))]
    .filter(isHashtagName)
    .slice(0, maxPerPost);

// ハッシュタグの部分だけを、別の文字に置き換える
export const replaceHashtags = (
  text: string,
  replace: (name: string, whole: string) => string,
): string => text.replace(pattern, (whole, name) => replace(name, whole));

// 本文の最後に並んだハッシュタグを切り離す (画面では下にまとめて出すため)
export const splitLastHashtags = (text: string, names: string[]): string => {
  const last = new RegExp(`(?:^|\\s+)[#＃](${word})\\s*$`, "u");
  let body = text;
  for (
    let m = last.exec(body);
    m && names.includes(m[1]);
    m = last.exec(body)
  ) {
    body = body.slice(0, m.index);
  }
  return body;
};

// 本文に書かれていないハッシュタグを、最後に書き足す
export const addHashtags = (text: string, names: string[]): string => {
  const written = findHashtags(text);
  const missing = names.filter((n) => isHashtagName(n) && !written.includes(n));
  return missing.length > 0
    ? `${text}\n\n${missing.map((n) => `#${n}`).join(" ")}`
    : text;
};

// 消したハッシュタグを本文からも外す。文の途中のものは # だけを取る
export const removeHashtag = (text: string, name: string): string => {
  const names = findHashtags(text);
  const body = splitLastHashtags(text, names);
  const rest = findHashtags(text.slice(body.length)).filter((n) => n !== name);
  const cleaned = replaceHashtags(body, (n, whole) => (n === name ? n : whole));
  return addHashtags(cleaned, rest).trim() || text;
};

export const hashtagHref = (name: string) =>
  `/?tag=${encodeURIComponent(name)}#posts`;
