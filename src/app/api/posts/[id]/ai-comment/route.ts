import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { aiErrorResponse, errorResponse } from "@/lib/apiError";
import { shuffle, writeComments } from "@/lib/aiWriter";
import { readSocial, toComments, updateSocial } from "@/lib/social";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

const readersPerRequest = 4;

// [GET] /api/posts/[id]/ai-comment コメントの一覧
export const GET = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    return NextResponse.json(toComments(await readSocial(), id));
  } catch (e) {
    console.error(e);
    return errorResponse("コメントの取得に失敗しました", 500);
  }
};

// [POST] /api/posts/[id]/ai-comment ユーザーたちにコメントを書いてもらう
export const POST = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    const post = await prisma.post.findUnique({
      where: { id },
      select: { title: true, content: true },
    });
    if (!post) return errorResponse("投稿記事が見つかりませんでした", 404);

    // 記事を書いた本人は除き、まだコメントしていない人を優先して選ぶ
    const social = await readSocial();
    const used = new Set((social.comments[id] ?? []).map((c) => c.userId));
    const readers = shuffle(
      social.users.filter((u) => u.id !== social.authors[id]),
    )
      .sort((a, b) => Number(used.has(a.id)) - Number(used.has(b.id)))
      .slice(0, readersPerRequest);
    if (readers.length === 0) {
      return errorResponse("コメントできるユーザーがいません", 400);
    }

    const added = await writeComments(post, readers);
    const comments = await updateSocial((latest) => {
      latest.comments[id] = [
        ...(latest.comments[id] ?? []),
        ...added.map((c) => ({
          ...c,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          likes: [],
        })),
      ];
      return toComments(latest, id);
    });
    return NextResponse.json(comments);
  } catch (e) {
    return aiErrorResponse(e, "コメントの作成に失敗しました");
  }
};
