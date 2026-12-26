// ブログに記事やコメントを書く「AIユーザー」
export const contentTypes = {
  knowledge: "ためになる知識",
  daily: "日常の出来事",
  both: "両方",
} as const;
export type ContentType = keyof typeof contentTypes;

export const userIcons = [
  "seedling",
  "hammer",
  "cat",
  "pen",
  "moon",
  "flask",
  "bolt",
  "mug",
  "dog",
  "music",
  "palette",
  "gamepad",
  "book",
  "utensils",
  "star",
  "ghost",
] as const;
export type UserIcon = (typeof userIcons)[number];

// 色の名前と、カバー画像に使うカラーコード
export const userColors = {
  emerald: "34d399",
  orange: "fb923c",
  amber: "fcd34d",
  slate: "94a3b8",
  sky: "38bdf8",
  indigo: "818cf8",
  pink: "f472b6",
  stone: "d6d3d1",
} as const;
export type UserColor = keyof typeof userColors;

export type UserInput = {
  name: string;
  style: string; // 性格と口調
  topic: string; // 投稿する話題
  contentType: ContentType;
  icon: UserIcon;
  color: UserColor;
  // アイコン画像。無ければ null。新しく選んだ画像は data: で始まる文字列で送る
  image: string | null;
};

export type User = UserInput & { id: string };
export type UserWithCount = User & { postCount: number };

// 記事やコメントの横に出す、書いた人の情報
export type Author = {
  id: string;
  name: string;
  icon: UserIcon | "owner" | "unknown";
  color: UserColor;
  image: string | null;
  isAi: boolean;
};

export type Comment = {
  id: string;
  text: string;
  createdAt: string;
  author: Author;
  likeCount: number;
  liked: boolean;
};

export const userLimits = { count: 20, name: 20, style: 200, topic: 100 };

// 管理人 (自分) のプロフィール
export type Profile = { name: string; bio: string };
export const profileLimits = { name: 20, bio: 200 };
