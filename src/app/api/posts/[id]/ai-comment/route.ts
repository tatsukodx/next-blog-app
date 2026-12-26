import { NextResponse } from "next/server";
import { addComments } from "@/lib/addComments";
import { aiErrorResponse, errorResponse } from "@/lib/apiError";
import { readSocial, toComments } from "@/lib/social";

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
    return NextResponse.json(await addComments(id, readersPerRequest));
  } catch (e) {
    return aiErrorResponse(e, "コメントの作成に失敗しました");
  }
};
