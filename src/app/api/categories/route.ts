import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/apiError";
import type { CategoryWithCount } from "@/app/_types/Category";

export const dynamic = "force-dynamic"; // 毎回 DB から最新を取得する

// [GET] /api/categories カテゴリの一覧
export const GET = async () => {
  try {
    const rows = await prisma.category.findMany({
      select: { id: true, name: true, _count: { select: { posts: true } } },
      orderBy: { createdAt: "desc" },
    });
    const categories: CategoryWithCount[] = rows.map((c) => ({
      id: c.id,
      name: c.name,
      postCount: c._count.posts,
    }));
    return NextResponse.json(categories);
  } catch (e) {
    console.error(e);
    return errorResponse("カテゴリの取得に失敗しました", 500);
  }
};
