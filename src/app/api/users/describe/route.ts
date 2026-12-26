import { NextResponse } from "next/server";
import { userLimits } from "@/app/_types/User";
import { describeUser } from "@/lib/aiWriter";
import { aiErrorResponse, errorResponse, readJson } from "@/lib/apiError";

// [POST] /api/users/describe 短い指示から、ユーザーの説明を作ってもらう
// ここではまだ保存しない。本人が確認・修正してから登録する
export const POST = async (req: Request) => {
  const body = (await readJson(req)) as {
    hint?: unknown;
    name?: unknown;
  } | null;
  if (typeof body?.hint !== "string" || typeof body.name !== "string") {
    return errorResponse("リクエストの形式が正しくありません", 400);
  }
  const hint = body.hint.trim();
  if (!hint || hint.length > userLimits.hint) {
    return errorResponse(
      `指示は1文字以上${userLimits.hint}文字以内で入力してください。`,
      400,
    );
  }
  try {
    const name = body.name.trim().slice(0, userLimits.name);
    return NextResponse.json(await describeUser(hint, name));
  } catch (e) {
    return aiErrorResponse(e, "説明の作成に失敗しました");
  }
};
