import { NextResponse } from "next/server";
import { userLimits, type Message } from "@/app/_types/User";
import { writeDm } from "@/lib/aiWriter";
import { aiErrorResponse, errorResponse, readJson } from "@/lib/apiError";
import { readSocial, toAuthor, updateSocial } from "@/lib/social";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

const maxSaved = 200; // 1人につき残しておくメッセージの数

const toMessage = (text: string, isMine: boolean): Message => ({
  id: crypto.randomUUID(),
  isMine,
  text,
  createdAt: new Date().toISOString(),
});

// ユーザーがいなければ null
const addMessages = (userId: string, added: Message[]) =>
  updateSocial((social) => {
    if (!social.users.some((u) => u.id === userId)) return null;
    const list = [...(social.dms[userId] ?? []), ...added].slice(-maxSaved);
    social.dms[userId] = list;
    return list;
  });

// [GET] /api/dm/[id] このユーザーとのやりとり
export const GET = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    const social = await readSocial();
    if (!social.users.some((u) => u.id === id)) {
      return errorResponse("ユーザーが見つかりませんでした", 404);
    }
    return NextResponse.json({
      user: toAuthor(social, id),
      messages: social.dms[id] ?? [],
    });
  } catch (e) {
    console.error(e);
    return errorResponse("DMの取得に失敗しました", 500);
  }
};

// [POST] /api/dm/[id] メッセージを送って、返事をもらう
// text を付けずに送ると、返事だけをもう一度頼む (前に失敗したとき用)
export const POST = async (req: Request, { params }: Context) => {
  const { id } = await params;
  const body = (await readJson(req)) as { text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (text.length > userLimits.message) {
    return errorResponse(
      `メッセージは${userLimits.message}文字以内で入力してください。`,
      400,
    );
  }
  try {
    // 返事に失敗しても消えないよう、自分のメッセージを先に保存する
    const history = await addMessages(id, text ? [toMessage(text, true)] : []);
    if (!history) return errorResponse("ユーザーが見つかりませんでした", 404);
    if (!history.at(-1)?.isMine) {
      return errorResponse("返事を待っているメッセージがありません", 400);
    }
    const social = await readSocial();
    const user = social.users.find((u) => u.id === id);
    if (!user) return errorResponse("ユーザーが見つかりませんでした", 404);
    const replies = await writeDm(user, history, social);
    const messages = await addMessages(
      id,
      replies.map((reply) => toMessage(reply, false)),
    );
    return NextResponse.json({ messages: messages ?? [] });
  } catch (e) {
    return aiErrorResponse(e, "返事の作成に失敗しました");
  }
};

// [DELETE] /api/dm/[id] やりとりを全部消す
export const DELETE = async (_req: Request, { params }: Context) => {
  const { id } = await params;
  try {
    await updateSocial((social) => {
      delete social.dms[id];
    });
    return NextResponse.json({ msg: "DMを削除しました。" });
  } catch (e) {
    console.error(e);
    return errorResponse("DMの削除に失敗しました", 500);
  }
};
