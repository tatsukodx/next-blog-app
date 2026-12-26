"use client";
import { useParams } from "next/navigation";
import DOMPurify from "isomorphic-dompurify";
import type { Post } from "@/app/_types/Post";
import AuthorLine from "@/app/_components/AuthorLine";
import CategoryBadge from "@/app/_components/CategoryBadge";
import Comments from "@/app/_components/Comments";
import CoverImage from "@/app/_components/CoverImage";
import LikeButton from "@/app/_components/LikeButton";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { useApi } from "@/app/_utils/useApi";

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: post, setData, error } = useApi<Post>(`/api/posts/${id}`, true);

  if (error) return <ErrorMessage message={error} />;
  if (!post) return <Loading />;

  // 許可したタグだけを残す (XSS対策)
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main>
      <article className="space-y-3">
        <AuthorLine author={post.author} createdAt={post.createdAt} />
        <h1 className="text-2xl font-bold break-words">{post.title}</h1>
        {post.categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.categories.map((c) => (
              <CategoryBadge key={c.id} name={c.name} />
            ))}
          </div>
        )}
        {post.coverImageURL && <CoverImage url={post.coverImageURL} alt="" />}
        <div
          className="leading-relaxed break-words whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
        {post.author.isAi && (
          <p className="text-sm text-mute">
            この記事はAIが書きました。内容が正しいとは限りません。
          </p>
        )}
        <div className="flex items-center gap-2 border-y border-line py-2">
          <LikeButton
            url={`/api/posts/${post.id}/like`}
            liked={post.liked}
            likeCount={post.likeCount}
            onChange={(like) =>
              setData((prev) => (prev ? { ...prev, ...like } : prev))
            }
          />
          {post.likedBy.length > 0 && (
            <span className="min-w-0 truncate text-sm text-mute">
              {post.likedBy.slice(0, 3).join("、")}
              {post.likedBy.length > 3 && ` ほか${post.likedBy.length - 3}人`}
              がいいねしました
            </span>
          )}
        </div>
      </article>
      <Comments key={post.id} postId={post.id} />
    </main>
  );
};

export default Page;
