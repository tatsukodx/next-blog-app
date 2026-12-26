import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Post } from "@/app/_types/Post";
import type { Author, Comment, Profile, User } from "@/app/_types/User";
import { defaultUsers } from "@/lib/defaultUsers";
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
  autoPost: boolean;
  lastPostAt: number; // 最後に自動投稿を試した時刻
  daily: { date: string; count: number }; // 1日の投稿数
};

const initialSocial = (): Social => ({
  owner: {
    name: "管理人",
    bio: "このブログの水槽を世話しています。プログラミングの勉強の記録も書きます。",
  },
  users: defaultUsers,
  authors: {},
  likes: {},
  comments: {},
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
  const social = {
    ...initialSocial(),
    ...(JSON.parse(text) as Partial<Social>),
  };
  // 機能を増やす前に作ったユーザーに無い項目を補う
  social.users = syncRelations(
    social.users.map((u) => ({
      ...u,
      image: u.image ?? null,
      relations: u.relations ?? [],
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
  if (!userId) {
    return {
      id: "owner",
      name: social.owner.name,
      icon: "owner",
      color: "slate",
      image: null,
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

export const toComments = (social: Social, postId: string): Comment[] => {
  const list = social.comments[postId] ?? [];
  return list.map((c) => {
    const parent = list.find((p) => p.id === c.replyTo);
    return {
      id: c.id,
      text: c.text,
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
  "author" | "likeCount" | "liked" | "likedBy" | "commentCount"
>;

// DB の記事に、書いた人・いいね・コメント数を付け足す
export const withSocial = (social: Social, post: BasePost): Post => {
  const likes = social.likes[post.id] ?? [];
  return {
    ...post,
    author: toAuthor(social, social.authors[post.id]),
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
