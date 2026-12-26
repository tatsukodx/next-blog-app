import { withSocial, type Social } from "@/lib/social";

// 投稿記事を取得するときに、どの項目を取り出すか
export const postSelect = {
  id: true,
  title: true,
  content: true,
  coverImageURL: true,
  createdAt: true,
  categories: {
    select: { category: { select: { id: true, name: true } } },
  },
} as const;

type PostRow = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: Date;
  categories: { category: { id: string; name: string } }[];
};

// DB の形 (中間テーブル入り) を、画面で使いやすい Post 型に変換する
export const toPost = (row: PostRow, social: Social) =>
  withSocial(social, {
    ...row,
    // 以前のAIの記事に付いていた、名前だけの仮画像は表示しない
    coverImageURL: row.coverImageURL.startsWith("https://placehold.jp/60/")
      ? ""
      : row.coverImageURL,
    createdAt: row.createdAt.toISOString(),
    categories: row.categories.map((c) => c.category),
  });
