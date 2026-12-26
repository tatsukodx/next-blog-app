import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, hasPrismaCode, readJson } from "@/lib/apiError";
import { validateCategoryName } from "@/lib/validators";

// [POST] /api/admin/categories カテゴリの新規作成
export const POST = async (req: Request) => {
  const body = (await readJson(req)) as { name?: unknown } | null;
  if (typeof body?.name !== "string") {
    return errorResponse("リクエストの形式が正しくありません", 400);
  }
  const message = validateCategoryName(body.name);
  if (message) return errorResponse(message, 400);

  try {
    const category = await prisma.category.create({
      data: { name: body.name.trim() },
    });
    return NextResponse.json(category);
  } catch (e) {
    if (hasPrismaCode(e, "P2002")) {
      return errorResponse("同じ名前のカテゴリがすでにあります", 409);
    }
    console.error(e);
    return errorResponse("カテゴリの作成に失敗しました", 500);
  }
};
