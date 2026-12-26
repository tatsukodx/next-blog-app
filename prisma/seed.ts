import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const coverImage = (color: string) =>
  `https://w1980.blob.core.windows.net/pg3/cover-img-${color}.jpg`;

const posts = [
  {
    title: "春はあけぼの",
    content:
      "春はあけぼの。<br/>やうやう白くなりゆく山ぎは、すこしあかりて、紫だちたる雲のほそくたなびきたる。",
    coverImageURL: coverImage("purple"),
    categories: ["古典"],
  },
  {
    title: "夏は夜",
    content:
      "夏は夜。<br/>月のころはさらなり。<br/>やみもなほ、蛍の多く飛びちがひたる。また、ただ一つ二つなど、ほのかにうち光りて行くもをかし。雨など降るもをかし。",
    coverImageURL: coverImage("green"),
    categories: ["古典"],
  },
  {
    title: "fetchは404でも失敗にならない",
    content:
      "存在しないURLを<b>fetch</b>しても、返事さえ届けばエラーにはなりません。<br/>そのため、<b>response.ok</b>を自分で確かめる必要があります。<br/>確かめずに進むと、画面がLoadingのまま止まるなど、原因の分かりにくい不具合になります。",
    coverImageURL: coverImage("red"),
    categories: ["TypeScript", "Next.js"],
  },
];

const main = async () => {
  // 何度実行しても同じ状態になるように、最初に全部消す
  await prisma.postCategory.deleteMany();
  await prisma.post.deleteMany();
  await prisma.category.deleteMany();

  const ids = new Map<string, string>();
  for (const name of ["古典", "TypeScript", "Next.js"]) {
    const category = await prisma.category.create({ data: { name } });
    ids.set(name, category.id);
  }

  for (const { categories, ...data } of posts) {
    await prisma.post.create({
      data: {
        ...data,
        categories: {
          create: categories.map((name) => ({ categoryId: ids.get(name)! })),
        },
      },
    });
  }
  console.log(`カテゴリ${ids.size}件、投稿記事${posts.length}件を作成しました`);
};

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
