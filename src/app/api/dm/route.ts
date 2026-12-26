import { NextResponse } from "next/server";
import type { Conversation } from "@/app/_types/User";
import { errorResponse } from "@/lib/apiError";
import { readSocial, toAuthor } from "@/lib/social";

export const dynamic = "force-dynamic";

// [GET] /api/dm DM の一覧。やりとりが新しい順で、まだ話していない人は後ろ
export const GET = async () => {
  try {
    const social = await readSocial();
    const conversations: Conversation[] = social.users
      .map((u) => ({
        user: toAuthor(social, u.id),
        last: social.dms[u.id]?.at(-1) ?? null,
      }))
      .sort((a, b) =>
        (b.last?.createdAt ?? "").localeCompare(a.last?.createdAt ?? ""),
      );
    return NextResponse.json(conversations);
  } catch (e) {
    console.error(e);
    return errorResponse("DMの取得に失敗しました", 500);
  }
};
