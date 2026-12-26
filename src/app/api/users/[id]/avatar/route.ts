import { errorResponse } from "@/lib/apiError";
import { readAvatar } from "@/lib/avatar";

type Context = { params: Promise<{ id: string }> };

// [GET] /api/users/[id]/avatar ユーザーのアイコン画像
export const GET = async (_req: Request, { params }: Context) => {
  const avatar = await readAvatar((await params).id);
  if (!avatar) return errorResponse("画像が見つかりませんでした", 404);
  return new Response(new Uint8Array(avatar.data), {
    headers: {
      "Content-Type": avatar.type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
