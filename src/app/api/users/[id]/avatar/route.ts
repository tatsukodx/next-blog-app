import { errorResponse } from "@/lib/apiError";
import { readAvatar } from "@/lib/avatar";
import { imageResponse } from "@/lib/imageFile";

type Context = { params: Promise<{ id: string }> };

// [GET] /api/users/[id]/avatar ユーザーのアイコン画像
export const GET = async (_req: Request, { params }: Context) => {
  const avatar = await readAvatar((await params).id);
  return avatar
    ? imageResponse(avatar)
    : errorResponse("画像が見つかりませんでした", 404);
};
