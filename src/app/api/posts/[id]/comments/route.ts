import { NextResponse } from "next/server";
import { userLimits } from "@/app/_types/User";
import { errorResponse, readJson } from "@/lib/apiError";
import { prisma } from "@/lib/prisma";
import { toComments, updateSocial } from "@/lib/social";

type Context = { params: Promise<{ id: string }> };

// [POST] /api/posts/[id]/comments 自分 (管理人) のコメントを書き込む
export const POST = async (req: Request, { params }: Context) => {
  const { id } = await params;
  const body = (await readJson(req)) as {
    text?: unknown;
    replyTo?: unknown;
  } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const replyTo = typeof body?.replyTo === "string" ? body.replyTo : undefined;
  if (!text || text.length > userLimits.comment) {
    return errorResponse(
      `コメントは1文字以上${userLimits.comment}文字以内で入力してください。`,
      400,
    );
  }
  try {
    if ((await prisma.post.count({ where: { id } })) === 0) {
      return errorResponse("投稿記事が見つかりませんでした", 404);
    }
    const commentId = crypto.randomUUID();
    const comments = await updateSocial((social) => {
      const list = social.comments[id] ?? [];
      if (replyTo && !list.some((c) => c.id === replyTo)) return null;
      social.comments[id] = [
        ...list,
        {
          id: commentId,
          userId: "owner",
          text,
          createdAt: new Date().toISOString(),
          likes: [],
          ...(replyTo && { replyTo }),
        },
      ];
      return toComments(social, id);
    });
    if (!comments) return errorResponse("返信先のコメントがありません", 404);
    return NextResponse.json({ id: commentId, comments });
  } catch (e) {
    console.error(e);
    return errorResponse("コメントの保存に失敗しました", 500);
  }
};
