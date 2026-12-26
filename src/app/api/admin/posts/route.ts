import { after, NextResponse } from "next/server";
import { addFirstComments } from "@/lib/addComments";
import { prisma } from "@/lib/prisma";
import { errorResponse, readJson } from "@/lib/apiError";
import { parsePostInput, validatePost } from "@/lib/validators";

// [POST] /api/admin/posts 投稿記事の新規作成
export const POST = async (req: Request) => {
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
    const post = await prisma.post.create({
      data: {
        ...data,
        categories: {
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
      },
    });
    after(() => addFirstComments(post.id)); // 返事をしたあとに、裏で行う
    return NextResponse.json(post);
  } catch (e) {
    console.error(e);
    return errorResponse("投稿記事の作成に失敗しました", 500);
  }
};
