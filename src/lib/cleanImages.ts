import { imageFolder } from "@/lib/imageFile";
import { findImages, isUploadedImage } from "@/lib/postImages";
import { prisma } from "@/lib/prisma";

// 記事の画像を data/images に保存する
export const postImageFolder = imageFolder("images");

type PostImages = { content: string; coverImageURL: string };

const urlsOf = ({ content, coverImageURL }: PostImages) => [
  ...findImages(content),
  ...(isUploadedImage(coverImageURL) ? [coverImageURL] : []),
];

// 変更や削除の前の記事にあった画像のうち、もうどの記事でも使っていないものを消す
export const removeUnusedImages = async (before: PostImages) => {
  for (const url of new Set(urlsOf(before))) {
    const used = await prisma.post.count({
      where: { OR: [{ content: { contains: url } }, { coverImageURL: url }] },
    });
    if (used === 0) await postImageFolder.remove(url.split("/").at(-1)!);
  }
};
