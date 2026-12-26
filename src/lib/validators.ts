import {
  userColors,
  userIcons,
  userLimits,
  type Relation,
  type UserInput,
} from "@/app/_types/User";

// 入力チェック。画面 (フォーム) と API の両方から使う

export type PostInput = {
  title: string;
  content: string;
  coverImageURL: string;
  categoryIds: string[];
};

export type PostErrors = Partial<Record<keyof PostInput, string>>;

const isHttpsUrl = (value: string): boolean => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

export const validatePost = (input: PostInput): PostErrors => {
  const errors: PostErrors = {};
  const title = input.title.trim();
  if (title.length < 2 || title.length > 50) {
    errors.title = "タイトルは2文字以上50文字以内で入力してください。";
  }
  const content = input.content.trim();
  if (content.length < 1 || content.length > 5000) {
    errors.content = "本文は1文字以上5000文字以内で入力してください。";
  }
  // カバー画像は無くてもよい (文字だけの投稿になる)
  if (input.coverImageURL.trim() && !isHttpsUrl(input.coverImageURL.trim())) {
    errors.coverImageURL = "https:// から始まる画像のURLを入力してください。";
  }
  return errors;
};

// 問題がなければ null、あればエラーメッセージを返す
export const validateCategoryName = (name: string): string | null => {
  const length = name.trim().length;
  return length < 2 || length > 16
    ? "カテゴリ名は2文字以上16文字以内で入力してください。"
    : null;
};

// API に届いた JSON を PostInput の形に整える (形が違えば null)
export const parsePostInput = (body: unknown): PostInput | null => {
  if (typeof body !== "object" || body === null) return null;
  const { title, content, coverImageURL, categoryIds } = body as Record<
    string,
    unknown
  >;
  if (
    typeof title !== "string" ||
    typeof content !== "string" ||
    typeof coverImageURL !== "string" ||
    !Array.isArray(categoryIds) ||
    !categoryIds.every((id) => typeof id === "string")
  ) {
    return null;
  }
  return {
    title: title.trim(),
    content: content.trim(),
    coverImageURL: coverImageURL.trim(),
    categoryIds: [...new Set(categoryIds as string[])], // 重複を取り除く
  };
};

// ユーザーの設定を確かめる。問題があればエラーメッセージを返す
export const validateUser = (input: UserInput): string | null => {
  const check = (label: string, value: string, max: number) =>
    value.trim().length < 1 || value.trim().length > max
      ? `${label}は1文字以上${max}文字以内で入力してください。`
      : null;
  if (input.topic.trim().length > userLimits.topic) {
    return `好きなものは${userLimits.topic}文字以内で入力してください。`;
  }
  if (input.relations.length > userLimits.relations) {
    return `関係は${userLimits.relations}人までです。`;
  }
  const relationIds = input.relations.map((r) => r.userId);
  if (new Set(relationIds).size !== relationIds.length) {
    return "同じ相手との関係が2つあります。1つにまとめてください。";
  }
  return (
    check("名前", input.name, userLimits.name) ??
    check("性格と口調", input.style, userLimits.style) ??
    input.relations
      .map((r) => check("関係", r.label, userLimits.relation))
      .find((message) => message !== null) ??
    null
  );
};

const isRelation = (value: unknown): value is Relation => {
  if (typeof value !== "object" || value === null) return false;
  const { userId, label } = value as Partial<Relation>;
  return typeof userId === "string" && !!userId && typeof label === "string";
};

export const parseUserInput = (body: unknown): UserInput | null => {
  if (typeof body !== "object" || body === null) return null;
  const { name, style, topic, relations, icon, color, image } =
    body as Partial<UserInput>;
  if (
    typeof name !== "string" ||
    typeof style !== "string" ||
    typeof topic !== "string" ||
    !Array.isArray(relations) ||
    !relations.every(isRelation) ||
    !icon ||
    !userIcons.includes(icon) ||
    !color ||
    !Object.hasOwn(userColors, color) ||
    (image !== null && typeof image !== "string")
  ) {
    return null;
  }
  return {
    name: name.trim(),
    style: style.trim(),
    topic: topic.trim(),
    relations: relations.map(({ userId, label, auto }) => ({
      userId,
      label: label.trim(),
      ...(auto === true && { auto }),
    })),
    icon,
    color,
    image,
  };
};
