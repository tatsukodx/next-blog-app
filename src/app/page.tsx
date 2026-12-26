"use client";
import { useState } from "react";
import type { Post } from "@/app/_types/Post";
import Aquarium from "@/app/_components/Aquarium";
import PostList from "@/app/_components/PostList";
import { useApi } from "@/app/_utils/useApi";

const Page: React.FC = () => {
  const { data: posts, error } = useApi<Post[]>("/api/posts", true);
  const [categoryId, setCategoryId] = useState(""); // 空文字は「すべて」

  // 記事に付いているカテゴリを、重複なしで集める
  const categories = [
    ...new Map(
      posts?.flatMap((post) => post.categories).map((c) => [c.id, c]),
    ).values(),
  ];
  const shownPosts = categoryId
    ? posts?.filter((post) => post.categories.some((c) => c.id === categoryId))
    : posts;

  return (
    <main>
      <Aquarium posts={posts} />
      <div className="mb-3 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">みんなの投稿</h1>
        {categories.length > 0 && (
          <select
            aria-label="カテゴリで絞り込む"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="max-w-44 rounded-full border border-line bg-panel px-3 py-1.5 text-sm"
          >
            <option value="">すべてのカテゴリ</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <PostList
        posts={shownPosts}
        error={error}
        emptyText="記事はまだありません。"
      />
    </main>
  );
};

export default Page;
