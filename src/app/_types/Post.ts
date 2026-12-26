import type { Category } from "./Category";
import type { Author } from "./User";

export type Post = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  categories: Category[];
  coverImageURL: string;
  author: Author;
  likeCount: number;
  liked: boolean; // 自分がいいねしたか
  likedBy: string[]; // いいねしたユーザーの名前
  commentCount: number;
};
