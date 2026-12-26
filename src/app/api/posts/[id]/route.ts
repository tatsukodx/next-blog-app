import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/apiError";
import { postSelect, toPost } from "@/lib/postQuery";
import { readSocial } from "@/lib/social";

type Context = { params: Promise<{ id: string }> };

// [GET] /api/posts/[id] 投稿記事を1件取得
export const GET = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    const row = await prisma.post.findUnique({
      where: { id },
      select: postSelect,
    });
    if (!row) return errorResponse("投稿記事が見つかりませんでした", 404);
    return NextResponse.json(toPost(row, await readSocial()));
  } catch (e) {
    console.error(e);
    return errorResponse("投稿記事の取得に失敗しました", 500);
  }
};
