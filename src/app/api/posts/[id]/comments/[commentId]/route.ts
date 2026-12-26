import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/apiError";
import { toComments, updateSocial } from "@/lib/social";

type Context = { params: Promise<{ id: string; commentId: string }> };

// [DELETE] 自分のコメントを消す (AIユーザーのコメントは消せない)
export const DELETE = async (_req: Request, { params }: Context) => {
  const { id, commentId } = await params;
  try {
    const comments = await updateSocial((social) => {
      const list = social.comments[id] ?? [];
      const target = list.find((c) => c.id === commentId);
      if (target?.userId !== "owner") return null;
      social.comments[id] = list.filter((c) => c !== target);
      return toComments(social, id);
    });
    if (!comments) return errorResponse("コメントが見つかりませんでした", 404);
    return NextResponse.json(comments);
  } catch (e) {
    console.error(e);
    return errorResponse("コメントの削除に失敗しました", 500);
  }
};
