import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Post } from "@/app/_types/Post";
import type {
  Author,
  Comment,
  Message,
  Profile,
  User,
} from "@/app/_types/User";
import { defaultUsers } from "@/lib/defaultUsers";
import { findMentions } from "@/lib/mentions";
import { syncRelations } from "@/lib/relations";

// schema.prisma を変えずに「書いた人・いいね・コメント」を扱うため、
// それらは data/social.json という1つのファイルに保存する
const filePath = path.join(process.cwd(), "data", "social.json");

export const ME = "me"; // サイトを見ている自分を表すID

export type StoredComment = {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
  likes: string[]; // いいねした人のID
  replyTo?: string; // 返信先のコメントのID
};

export type Social = {
  owner: Profile; // 管理人 (自分)
  users: User[];
  authors: Record<string, string>; // 記事ID → 書いたユーザーのID
  likes: Record<string, string[]>; // 記事ID → いいねした人のID
  comments: Record<string, StoredComment[]>; // 記事ID → コメント
  dms: Record<string, Message[]>; // ユーザーのID → DM のやりとり
  recentGenres: string[]; // 最近すすめた記事の題材
  autoPost: boolean;
  lastPostAt: number; // 最後に自動投稿を試した時刻
  daily: { date: string; count: number }; // 1日の投稿数
};

const initialSocial = (): Social => ({
  owner: {
    name: "管理人",
    bio: "このブログの水槽を世話しています。プログラミングの勉強の記録も書きます。",
    icon: "owner",
    color: "amber",
    image: null,
  },
  users: defaultUsers,
  authors: {},
  likes: {},
  comments: {},
  dms: {},
  recentGenres: [],
  autoPost: true,
  lastPostAt: 0,
  daily: { date: "", count: 0 },
});

export const readSocial = async (): Promise<Social> => {
  let text: string;
  try {
    text = await readFile(filePath, "utf-8");
  } catch (e) {
    // まだファイルが無いときだけ初期データを使う
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return initialSocial();
    throw e;
  }
  const initial = initialSocial();
  const saved = JSON.parse(text) as Partial<Social>;
  const social = {
    ...initial,
    ...saved,
    owner: { ...initial.owner, ...saved.owner },
  };
  // 機能を増やす前に作ったユーザーに無い項目を補う
  social.users = syncRelations(
    social.users.map((u) => ({
      ...u,
      image: u.image ?? null,
      relations: u.relations ?? [],
      bio: u.bio ?? "",
    })),
  );
  return social;
};

// 同時に書き込んでデータが消えないよう、変更は1つずつ順番に行う
const globalForSocial = globalThis as unknown as {
  socialQueue?: Promise<unknown>;
};

export const updateSocial = <T>(change: (social: Social) => T): Promise<T> => {
  const run = async () => {
    const social = await readSocial();
    const result = change(social);
    await mkdir(path.dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.tmp`;
    await writeFile(tempPath, JSON.stringify(social, null, 2));
    await rename(tempPath, filePath);
    return result;
  };
  const next = (globalForSocial.socialQueue ?? Promise.resolve()).then(
    run,
    run,
  );
  globalForSocial.socialQueue = next.catch(() => undefined);
  return next;
};

// いいねを付ける / 外す
export const toggleId = (ids: string[], id: string): string[] =>
  ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];

export const toAuthor = (
  social: Social,
  userId: string | undefined,
): Author => {
  if (!userId || userId === "owner") {
    const { name, icon, color, image } = social.owner;
    return {
      id: "owner",
      name,
      icon,
      color,
      image,
      isAi: false,
    };
  }
  const user = social.users.find((u) => u.id === userId);
  return user
    ? {
        id: user.id,
        name: user.name,
        icon: user.icon,
        color: user.color,
        image: user.image ?? null,
        isAi: true,
      }
    : {
        id: "unknown",
        name: "退会したユーザー",
        icon: "unknown",
        color: "slate",
        image: null,
        isAi: true,
      };
};

// 「@名前」で呼べる人の一覧
export const mentionable = (social: Social) => [
  ...social.users,
  { id: "owner", name: social.owner.name },
];

export const toComments = (social: Social, postId: string): Comment[] => {
  const list = social.comments[postId] ?? [];
  return list.map((c) => {
    const parent = list.find((p) => p.id === c.replyTo);
    return {
      id: c.id,
      text: c.text,
      mentions: findMentions(c.text, mentionable(social)),
      createdAt: c.createdAt,
      author: toAuthor(social, c.userId),
      likeCount: c.likes.length,
      liked: c.likes.includes(ME),
      replyTo: parent
        ? { id: parent.id, name: toAuthor(social, parent.userId).name }
        : null,
    };
  });
};

type BasePost = Omit<
  Post,
  "author" | "mentions" | "likeCount" | "liked" | "likedBy" | "commentCount"
>;

// DB の記事に、書いた人・いいね・コメント数を付け足す
export const withSocial = (social: Social, post: BasePost): Post => {
  const likes = social.likes[post.id] ?? [];
  return {
    ...post,
    author: toAuthor(social, social.authors[post.id]),
    mentions: findMentions(post.content, mentionable(social)),
    likeCount: likes.length,
    liked: likes.includes(ME),
    likedBy: likes.flatMap(
      (id) => social.users.find((u) => u.id === id)?.name ?? [],
    ),
    commentCount: social.comments[post.id]?.length ?? 0,
  };
};

export const removePostData = (postId: string) =>
  updateSocial((social) => {
    delete social.authors[postId];
    delete social.likes[postId];
    delete social.comments[postId];
  });
