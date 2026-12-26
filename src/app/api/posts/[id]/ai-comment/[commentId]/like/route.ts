import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/apiError";
import { ME, toggleId, updateSocial } from "@/lib/social";

type Context = { params: Promise<{ id: string; commentId: string }> };

// [POST] コメントにいいねする (もう一度送ると取り消す)
export const POST = async (_req: Request, { params }: Context) => {
  const { id, commentId } = await params;
  try {
    const likes = await updateSocial((social) => {
      const comment = social.comments[id]?.find((c) => c.id === commentId);
      if (!comment) return null;
      comment.likes = toggleId(comment.likes, ME);
      return comment.likes;
    });
    if (!likes) return errorResponse("コメントが見つかりませんでした", 404);
    return NextResponse.json({
      liked: likes.includes(ME),
      likeCount: likes.length,
    });
  } catch (e) {
    console.error(e);
    return errorResponse("いいねに失敗しました", 500);
  }
};
