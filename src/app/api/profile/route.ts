import { NextResponse } from "next/server";
import { profileLimits } from "@/app/_types/User";
import { errorResponse, readJson } from "@/lib/apiError";
import { readSocial, updateSocial } from "@/lib/social";

export const dynamic = "force-dynamic";

// [GET] /api/profile 管理人のプロフィール
export const GET = async () => {
  try {
    return NextResponse.json((await readSocial()).owner);
  } catch (e) {
    console.error(e);
    return errorResponse("プロフィールの取得に失敗しました", 500);
  }
};

// [PUT] /api/profile 管理人のプロフィールを変更する
export const PUT = async (req: Request) => {
  const body = (await readJson(req)) as {
    name?: unknown;
    bio?: unknown;
  } | null;
  if (typeof body?.name !== "string" || typeof body.bio !== "string") {
    return errorResponse("リクエストの形式が正しくありません", 400);
  }
  const owner = { name: body.name.trim(), bio: body.bio.trim() };
  if (!owner.name || owner.name.length > profileLimits.name) {
    return errorResponse(
      `名前は1文字以上${profileLimits.name}文字以内で入力してください。`,
      400,
    );
  }
  if (owner.bio.length > profileLimits.bio) {
    return errorResponse(
      `自己紹介は${profileLimits.bio}文字以内で入力してください。`,
      400,
    );
  }
  try {
    await updateSocial((social) => {
      social.owner = owner;
    });
    return NextResponse.json(owner);
  } catch (e) {
    console.error(e);
    return errorResponse("プロフィールの変更に失敗しました", 500);
  }
};
