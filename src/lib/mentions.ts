import type { Mention } from "@/app/_types/User";

// 文章の中の「@名前」を探す。画面と API の両方から使う

export type TextPart = { text: string; mention?: Mention };

// 文章を「ふつうの文」と「@名前」に切り分ける
export const splitMentions = (text: string, people: Mention[]): TextPart[] => {
  // 「シロ」と「シロコ」がいるときは、長いほうの名前を優先する
  const sorted = people
    .filter((p) => p.name)
    .sort((a, b) => b.name.length - a.name.length);
  const parts: TextPart[] = [];
  let start = 0; // まだ切り分けていない場所
  let i = 0;
  while (i < text.length) {
    const isMark = text[i] === "@" || text[i] === "＠";
    // メールアドレスの @ は数えない
    const isStart = isMark && !/[A-Za-z0-9._]/.test(text[i - 1] ?? "");
    const person = isStart
      ? sorted.find(({ name }) => {
          if (!text.startsWith(name, i + 1)) return false;
          // @Al が @Alice の途中に当たらないようにする
          const next = text[i + 1 + name.length] ?? "";
          return !(/[A-Za-z0-9]$/.test(name) && /[A-Za-z0-9]/.test(next));
        })
      : undefined;
    if (!person) {
      i += 1;
      continue;
    }
    if (start < i) parts.push({ text: text.slice(start, i) });
    const end = i + 1 + person.name.length;
    parts.push({
      text: text.slice(i, end),
      mention: { id: person.id, name: person.name },
    });
    start = end;
    i = end;
  }
  if (start < text.length) parts.push({ text: text.slice(start) });
  return parts;
};

// 呼ばれた人の一覧 (同じ人は1回だけ)
export const findMentions = (text: string, people: Mention[]): Mention[] => [
  ...new Map(
    splitMentions(text, people).flatMap(({ mention }) =>
      mention ? [[mention.id, mention] as const] : [],
    ),
  ).values(),
];

export const profileHref = (id: string) =>
  id === "owner" ? "/about" : `/users/${id}`;
