import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse, hasPrismaCode, readJson } from "@/lib/apiError";
import { removePostData } from "@/lib/social";
import { parsePostInput, validatePost } from "@/lib/validators";

type Context = { params: Promise<{ id: string }> };

// [PUT] /api/admin/posts/[id] 投稿記事の変更
export const PUT = async (req: Request, { params }: Context) => {
  const { id } = await params;
  const input = parsePostInput(await readJson(req));
  if (!input) return errorResponse("リクエストの形式が正しくありません", 400);
  const message = Object.values(validatePost(input))[0];
  if (message) return errorResponse(message, 400);

  const { categoryIds, ...data } = input;
  try {
    const found = await prisma.category.count({
      where: { id: { in: categoryIds } },
    });
    if (found !== categoryIds.length) {
      return errorResponse("指定されたカテゴリのいくつかが存在しません", 400);
    }
    // カテゴリの紐づけは「全部外してから付け直す」
    const post = await prisma.post.update({
      where: { id },
      data: {
        ...data,
        categories: {
          deleteMany: {},
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
      },
    });
    return NextResponse.json(post);
  } catch (e) {
    if (hasPrismaCode(e, "P2025")) {
      return errorResponse("投稿記事が見つかりませんでした", 404);
    }
    console.error(e);
    return errorResponse("投稿記事の変更に失敗しました", 500);
  }
};

// [DELETE] /api/admin/posts/[id] 投稿記事の削除
export const DELETE = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    const post = await prisma.post.delete({ where: { id } });
    await removePostData(id); // いいねやコメントも一緒に消す
    return NextResponse.json({ msg: `「${post.title}」を削除しました。` });
  } catch (e) {
    if (hasPrismaCode(e, "P2025")) {
      return errorResponse("投稿記事が見つかりませんでした", 404);
    }
    console.error(e);
    return errorResponse("投稿記事の削除に失敗しました", 500);
  }
};
