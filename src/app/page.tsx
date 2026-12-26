"use client";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Post } from "@/app/_types/Post";
import Aquarium from "@/app/_components/Aquarium";
import PostList from "@/app/_components/PostList";
import { Loading } from "@/app/_components/Status";
import { hashtagHref } from "@/lib/hashtags";
import { useApi } from "@/app/_utils/useApi";

const Home: React.FC = () => {
  const { data: posts, error } = useApi<Post[]>("/api/posts", true);
  const router = useRouter();
  const tag = useSearchParams().get("tag") ?? ""; // 空文字は「すべて」

  // 記事に付いているハッシュタグを、重複なしで集める
  const tags = [
    ...new Set([
      ...(tag ? [tag] : []),
      ...(posts ?? []).flatMap((post) => post.categories.map((c) => c.name)),
    ]),
  ];
  const shownPosts = tag
    ? posts?.filter((post) => post.categories.some((c) => c.name === tag))
    : posts;

  return (
    <main>
      <Aquarium posts={posts} />
      <div
        id="posts"
        className="mb-3 flex scroll-mt-4 items-center justify-between gap-3"
      >
        <h1 className="min-w-0 truncate text-2xl font-bold">
          {tag ? `#${tag}` : "みんなの投稿"}
        </h1>
        {tags.length > 0 && (
          <select
            aria-label="ハッシュタグで絞り込む"
            value={tag}
            onChange={(e) =>
              router.replace(
                e.target.value ? hashtagHref(e.target.value) : "/",
                { scroll: false },
              )
            }
            className="max-w-44 rounded-full border border-line bg-panel px-3 py-1.5 text-sm"
          >
            <option value="">すべての投稿</option>
            {tags.map((name) => (
              <option key={name} value={name}>
                #{name}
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

// URL の ?tag= を読む画面は、Suspense で包む決まりになっている
const Page: React.FC = () => (
  <Suspense fallback={<Loading />}>
    <Home />
  </Suspense>
);

export default Page;
