import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/apiError";
import { postSelect, toPost } from "@/lib/postQuery";
import { readSocial } from "@/lib/social";

export const dynamic = "force-dynamic"; // 毎回 DB から最新を取得する

// [GET] /api/posts 投稿記事の一覧 (新しい順)
export const GET = async () => {
  try {
    const rows = await prisma.post.findMany({
      select: postSelect,
      orderBy: { createdAt: "desc" },
    });
    const social = await readSocial();
    return NextResponse.json(rows.map((row) => toPost(row, social)));
  } catch (e) {
    console.error(e);
    return errorResponse("投稿記事の取得に失敗しました", 500);
  }
};
