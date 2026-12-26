export type Category = {
  id: string;
  name: string;
};

// 管理画面の一覧用 (そのカテゴリが付いた記事の数つき)
export type CategoryWithCount = Category & { postCount: number };
