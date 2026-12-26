import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, hasPrismaCode, readJson } from "@/lib/apiError";
import { validateCategoryName } from "@/lib/validators";

type Context = { params: Promise<{ id: string }> };

// [PUT] /api/admin/categories/[id] カテゴリ名の変更
export const PUT = async (req: Request, { params }: Context) => {
  const { id } = await params;
  const body = (await readJson(req)) as { name?: unknown } | null;
  if (typeof body?.name !== "string") {
    return errorResponse("リクエストの形式が正しくありません", 400);
  }
  const message = validateCategoryName(body.name);
  if (message) return errorResponse(message, 400);

  try {
    const category = await prisma.category.update({
      where: { id },
      data: { name: body.name.trim() },
    });
    return NextResponse.json(category);
  } catch (e) {
    if (hasPrismaCode(e, "P2002")) {
      return errorResponse("同じ名前のカテゴリがすでにあります", 409);
    }
    if (hasPrismaCode(e, "P2025")) {
      return errorResponse("カテゴリが見つかりませんでした", 404);
    }
    console.error(e);
    return errorResponse("カテゴリ名の変更に失敗しました", 500);
  }
};

// [DELETE] /api/admin/categories/[id] カテゴリの削除
export const DELETE = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    const category = await prisma.category.delete({ where: { id } });
    return NextResponse.json({ msg: `「${category.name}」を削除しました。` });
  } catch (e) {
    if (hasPrismaCode(e, "P2025")) {
      return errorResponse("カテゴリが見つかりませんでした", 404);
    }
    console.error(e);
    return errorResponse("カテゴリの削除に失敗しました", 500);
  }
};
