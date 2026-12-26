import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/apiError";
import { ME, toggleId, updateSocial } from "@/lib/social";

type Context = { params: Promise<{ id: string }> };

// [POST] /api/posts/[id]/like 記事にいいねする (もう一度送ると取り消す)
export const POST = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    if (!(await prisma.post.count({ where: { id } }))) {
      return errorResponse("投稿記事が見つかりませんでした", 404);
    }
    const likes = await updateSocial(
      (social) => (social.likes[id] = toggleId(social.likes[id] ?? [], ME)),
    );
    return NextResponse.json({
      liked: likes.includes(ME),
      likeCount: likes.length,
    });
  } catch (e) {
    console.error(e);
    return errorResponse("いいねに失敗しました", 500);
  }
};
