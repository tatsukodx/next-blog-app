import { after, NextResponse } from "next/server";
import type { User } from "@/app/_types/User";
import { addFirstComments } from "@/lib/addComments";
import { errorResponse, readJson } from "@/lib/apiError";
import { shuffle, writePost } from "@/lib/aiWriter";
import { prisma } from "@/lib/prisma";
import { readSocial, updateSocial } from "@/lib/social";

export const dynamic = "force-dynamic";

const postInterval = 3 * 60 * 1000; // 自動投稿の間隔 (3分)
const dailyLimit = 30; // 1日の自動投稿の上限 (Gemini の利用回数の節約)

// [GET] /api/activity 自動投稿が ON かどうか
export const GET = async () => {
  try {
    const { autoPost } = await readSocial();
    return NextResponse.json({ autoPost });
  } catch (e) {
    console.error(e);
    return errorResponse("設定の取得に失敗しました", 500);
  }
};

// [PUT] /api/activity 自動投稿の ON / OFF を切り替える
export const PUT = async (req: Request) => {
  const body = (await readJson(req)) as { autoPost?: unknown } | null;
  const autoPost = body?.autoPost;
  if (typeof autoPost !== "boolean") {
    return errorResponse("リクエストの形式が正しくありません", 400);
  }
  try {
    await updateSocial((social) => {
      social.autoPost = autoPost;
    });
    return NextResponse.json({ autoPost });
  } catch (e) {
    console.error(e);
    return errorResponse("設定の変更に失敗しました", 500);
  }
};

// [POST] /api/activity ユーザーたちを少し動かす
// サイトを開いている間、画面から定期的に呼ばれる
export const POST = async () => {
  try {
    const posts = await prisma.post.findMany({ select: { id: true } });

    const writer = await updateSocial((social) => {
      // 1. まだいいねしていない組み合わせから、1〜2件だけいいねする
      const candidates = posts.flatMap(({ id }) =>
        social.users
          .filter(
            (u) =>
              u.id !== social.authors[id] &&
              !(social.likes[id] ?? []).includes(u.id),
          )
          .map((u) => ({ postId: id, userId: u.id })),
      );
      const chosen = shuffle(candidates).slice(0, Math.random() < 0.5 ? 1 : 2);
      for (const { postId, userId } of chosen) {
        social.likes[postId] = [...(social.likes[postId] ?? []), userId];
      }

      // 2. 前の投稿から時間がたっていれば、次に書く人を決める
      const now = Date.now();
      const today = new Date(now).toDateString();
      if (social.daily.date !== today) social.daily = { date: today, count: 0 };
      const canPost =
        social.autoPost &&
        social.users.length > 0 &&
        now - social.lastPostAt >= postInterval &&
        social.daily.count < dailyLimit;
      let next: User | null = null;
      if (canPost) {
        const authorIds = Object.values(social.authors);
        const count = (u: User) => authorIds.filter((a) => a === u.id).length;
        next = shuffle(social.users).sort((a, b) => count(a) - count(b))[0];
        // 書く前に記録して、同時に2回投稿されるのを防ぐ
        social.lastPostAt = now;
        social.daily.count += 1;
      }
      return next;
    });

    let newPost: { id: string; title: string; userName: string } | null = null;
    if (writer) {
      try {
        const post = await writePost(writer, await readSocial());
        newPost = { ...post, userName: writer.name };
        after(() => addFirstComments(post.id)); // 返事をしたあとに、裏で行う
      } catch (e) {
        // AIが混んでいても、いいねなどは続ける。次の間隔でまた試す
        console.warn("自動投稿:", e instanceof Error ? e.message : e);
      }
    }
    return NextResponse.json({ newPost });
  } catch (e) {
    console.error(e);
    return errorResponse("ユーザーの活動に失敗しました", 500);
  }
};
