import { NextResponse } from "next/server";
import { addReplies } from "@/lib/addComments";
import { aiErrorResponse } from "@/lib/apiError";

type Context = { params: Promise<{ id: string; commentId: string }> };

// [POST] 自分のコメントに、AIユーザーから返事をもらう
export const POST = async (_req: Request, { params }: Context) => {
  const { id, commentId } = await params;
  try {
    return NextResponse.json(await addReplies(id, commentId));
  } catch (e) {
    return aiErrorResponse(e, "返事の作成に失敗しました");
  }
};
