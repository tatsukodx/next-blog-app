import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, hasPrismaCode, readJson } from "@/lib/apiError";
import { removeHashtag, replaceHashtags } from "@/lib/hashtags";
import { validateCategoryName } from "@/lib/validators";

type Context = { params: Promise<{ id: string }> };

// このカテゴリが付いた記事の本文を書き直す
const rewritePosts = async (
  categoryId: string,
  rewrite: (content: string) => string,
) => {
  const posts = await prisma.post.findMany({
    where: { categories: { some: { categoryId } } },
    select: { id: true, content: true },
  });
  return posts
    .map(({ id, content }) => ({ id, content, next: rewrite(content) }))
    .filter(({ content, next }) => content !== next)
    .map(({ id, next }) =>
      prisma.post.update({ where: { id }, data: { content: next } }),
    );
};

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
    const name = body.name.trim();
    const current = await prisma.category.findUnique({ where: { id } });
    if (!current) return errorResponse("カテゴリが見つかりませんでした", 404);
    const updates = await rewritePosts(id, (content) =>
      replaceHashtags(content, (tag, whole) =>
        tag === current.name ? `#${name}` : whole,
      ),
    );
    // 名前と本文を、まとめて変える (片方だけ変わるのを防ぐ)
    const [category] = await prisma.$transaction([
      prisma.category.update({ where: { id }, data: { name } }),
      ...updates,
    ]);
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
    const current = await prisma.category.findUnique({ where: { id } });
    if (!current) return errorResponse("カテゴリが見つかりませんでした", 404);
    const updates = await rewritePosts(id, (content) =>
      removeHashtag(content, current.name),
    );
    const [category] = await prisma.$transaction([
      prisma.category.delete({ where: { id } }),
      ...updates,
    ]);
    return NextResponse.json({ msg: `「${category.name}」を削除しました。` });
  } catch (e) {
    if (hasPrismaCode(e, "P2025")) {
      return errorResponse("カテゴリが見つかりませんでした", 404);
    }
    console.error(e);
    return errorResponse("カテゴリの削除に失敗しました", 500);
  }
};
