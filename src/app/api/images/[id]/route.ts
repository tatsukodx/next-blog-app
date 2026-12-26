import { errorResponse } from "@/lib/apiError";
import { postImageFolder } from "@/lib/cleanImages";
import { imageResponse } from "@/lib/imageFile";

type Context = { params: Promise<{ id: string }> };

// [GET] /api/images/[id] 記事の画像
export const GET = async (_req: Request, { params }: Context) => {
  const image = await postImageFolder.read((await params).id);
  return image
    ? imageResponse(image)
    : errorResponse("画像が見つかりませんでした", 404);
};
