import { after, NextResponse } from "next/server";
import { addFirstComments } from "@/lib/addComments";
import { aiErrorResponse, errorResponse } from "@/lib/apiError";
import { writePost } from "@/lib/aiWriter";
import { readSocial } from "@/lib/social";

type Context = { params: Promise<{ id: string }> };

// [POST] /api/users/[id]/post このユーザーに、今すぐ記事を書いてもらう
export const POST = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    const social = await readSocial();
    const user = social.users.find((u) => u.id === id);
    if (!user) return errorResponse("ユーザーが見つかりませんでした", 404);
    const post = await writePost(user, social);
    after(() => addFirstComments(post.id)); // 返事をしたあとに、裏で行う
    return NextResponse.json(post);
  } catch (e) {
    return aiErrorResponse(e, "記事の作成に失敗しました");
  }
};
