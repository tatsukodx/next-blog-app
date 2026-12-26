import {
  contentTypes,
  userColors,
  userIcons,
  userLimits,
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
  return (
    check("名前", input.name, userLimits.name) ??
    check("性格と口調", input.style, userLimits.style) ??
    check("よく書く話題", input.topic, userLimits.topic)
  );
};

export const parseUserInput = (body: unknown): UserInput | null => {
  if (typeof body !== "object" || body === null) return null;
  const { name, style, topic, contentType, icon, color, image } =
    body as Partial<UserInput>;
  if (
    typeof name !== "string" ||
    typeof style !== "string" ||
    typeof topic !== "string" ||
    !contentType ||
    !Object.hasOwn(contentTypes, contentType) ||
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
    contentType,
    icon,
    color,
    image,
  };
};
