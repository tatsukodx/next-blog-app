import { prisma } from "@/lib/prisma";
import { findHashtags } from "@/lib/hashtags";

// 本文の「#」をカテゴリとして登録し、記事に紐づける形で返す
export const linksFromContent = async (content: string) => {
  const categories = await Promise.all(
    findHashtags(content).map((name) =>
      prisma.category.upsert({
        where: { name },
        update: {},
        create: { name },
      }),
    ),
  );
  return categories.map(({ id }) => ({ categoryId: id }));
};
