import type { Comment } from "@/app/_types/User";
import { pickReaders, writeComments } from "@/lib/aiWriter";
import { GeminiError } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { readSocial, toComments, updateSocial } from "@/lib/social";

// 今コメントを書いている途中の記事。同じ記事に二重で頼まないための記録
const globalForComments = globalThis as unknown as {
  writingComments?: Map<string, Promise<Comment[]>>;
};
const writing = (globalForComments.writingComments ??= new Map());

const run = async (postId: string, count: number): Promise<Comment[]> => {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, title: true, content: true },
  });
  if (!post) throw new GeminiError("投稿記事が見つかりませんでした", 404);

  const social = await readSocial();
  const readers = pickReaders(social, postId, count);
  if (readers.length === 0) {
    throw new GeminiError("コメントできるユーザーがいません", 400);
  }
  const added = await writeComments(post, readers, social);
  return updateSocial((latest) => {
    latest.comments[postId] = [...(latest.comments[postId] ?? []), ...added];
    return toComments(latest, postId);
  });
};

// ユーザーたちにコメントを書いてもらい、保存する
// 書いている途中にもう一度呼ばれたら、同じ結果を待つ
export const addComments = (
  postId: string,
  count: number,
): Promise<Comment[]> => {
  const current = writing.get(postId);
  if (current) return current;
  const request = run(postId, count).finally(() => writing.delete(postId));
  writing.set(postId, request);
  return request;
};

// 投稿された直後に、裏でコメントを付けておく。人数は2〜5人でランダム
// 失敗しても投稿には影響しない (記事を開いたときに、もう一度頼む)
export const addFirstComments = async (postId: string): Promise<void> => {
  try {
    await addComments(postId, 2 + Math.floor(Math.random() * 4));
  } catch (e) {
    console.warn("最初のコメント:", e instanceof Error ? e.message : e);
  }
};
