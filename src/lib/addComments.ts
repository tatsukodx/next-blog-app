import type { Comment } from "@/app/_types/User";
import {
  authorIdOf,
  pickReaders,
  pickResponders,
  writeComments,
  writeReplies,
} from "@/lib/aiWriter";
import { GeminiError } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { findMentions } from "@/lib/mentions";
import { readSocial, toComments, updateSocial } from "@/lib/social";

// 今コメントを書いている途中の記事。同じ記事に二重で頼まないための記録
const globalForComments = globalThis as unknown as {
  writingComments?: Map<string, Promise<Comment[]>>;
};
const writing = (globalForComments.writingComments ??= new Map());

const findPost = async (postId: string) => {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, title: true, content: true },
  });
  if (!post) throw new GeminiError("投稿記事が見つかりませんでした", 404);
  return post;
};

const run = async (postId: string, count: number): Promise<Comment[]> => {
  const post = await findPost(postId);

  const social = await readSocial();
  const readers = pickReaders(social, postId, post.content, count);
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

const maxCalled = 6; // @で呼ばれて一度に来る人数の上限

// 記事の中で@で呼ばれていて、まだコメントしていない人の数
const countCalled = async (postId: string): Promise<number> => {
  const { content } = await findPost(postId);
  const social = await readSocial();
  const doneIds = (social.comments[postId] ?? []).map((c) => c.userId);
  const called = findMentions(content, social.users).filter(
    ({ id }) => id !== authorIdOf(social, postId) && !doneIds.includes(id),
  );
  return Math.min(called.length, maxCalled);
};

// 投稿された直後に、裏でコメントを付けておく。人数は2〜5人でランダム
// 失敗しても投稿には影響しない (記事を開いたときに、もう一度頼む)
export const addFirstComments = async (postId: string): Promise<void> => {
  try {
    const random = 2 + Math.floor(Math.random() * 4);
    await addComments(postId, Math.max(random, await countCalled(postId)));
  } catch (e) {
    console.warn("最初のコメント:", e instanceof Error ? e.message : e);
  }
};

// 記事を直して@を書き足したときに、呼ばれた人にだけ来てもらう
export const addCalledComments = async (postId: string): Promise<void> => {
  try {
    const count = await countCalled(postId);
    if (count > 0) await addComments(postId, count);
  } catch (e) {
    console.warn("呼ばれた人のコメント:", e instanceof Error ? e.message : e);
  }
};

// 管理人のコメントに返事をしてもらい、保存する
export const addReplies = async (
  postId: string,
  commentId: string,
): Promise<Comment[]> => {
  const post = await findPost(postId);
  const social = await readSocial();
  const comment = social.comments[postId]?.find(
    (c) => c.id === commentId && c.userId === "owner",
  );
  if (!comment) throw new GeminiError("コメントが見つかりませんでした", 404);
  const responders = pickResponders(social, postId, comment);
  if (responders.length === 0) return toComments(social, postId);
  const added = await writeReplies(post, comment, responders, social);
  return updateSocial((latest) => {
    const list = latest.comments[postId] ?? [];
    // 書いている間に元のコメントが消されていたら、返事も載せない
    if (list.some((c) => c.id === commentId)) {
      latest.comments[postId] = [...list, ...added];
    }
    return toComments(latest, postId);
  });
};
