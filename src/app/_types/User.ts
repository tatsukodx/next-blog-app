// ブログに記事やコメントを書く「AIユーザー」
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

// ほかのユーザーとの関係。userId が "owner" なら管理人との関係
export type Relation = {
  userId: string;
  label: string; // 「友達」「学校の同じ部」など
  mutual?: boolean; // false なら片方だけの関係 (相手には付けない)
  auto?: boolean; // 相手の設定から自動で付いた関係なら true
};

export type UserInput = {
  name: string;
  style: string; // 性格と口調
  topic: string; // 好きなもの (空でもよい)。何を書くかは本人が決める
  relations: Relation[];
  bio: string; // プロフィールに出す自己紹介。空なら本人 (AI) が書く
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

// 文章の中で「@名前」と呼ばれた人
export type Mention = { id: string; name: string };

export type Comment = {
  id: string;
  text: string;
  mentions: Mention[];
  createdAt: string;
  author: Author;
  likeCount: number;
  liked: boolean;
  replyTo: { id: string; name: string } | null; // どのコメントへの返信か
};

// DM の1つの吹き出し
export type Message = {
  id: string;
  isMine: boolean; // 自分が送ったものなら true
  text: string;
  createdAt: string;
};

// DM の一覧の1行
export type Conversation = { user: Author; last: Message | null };

export const userLimits = {
  count: 20,
  name: 20,
  style: 600,
  topic: 100,
  bio: 300,
  message: 500, // DM の1通
  comment: 300, // 自分が書くコメント
  relations: 10,
  relation: 60,
  hint: 200, // 「説明を作ってもらう」への指示
};

// 管理人 (自分) のプロフィール
export type Profile = {
  name: string;
  bio: string;
  icon: UserIcon | "owner"; // "owner" は最初から付いている画像
  color: UserColor;
  image: string | null;
};
export const profileLimits = { name: 20, bio: 200 };
