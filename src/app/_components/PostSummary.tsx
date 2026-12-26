"use client";
import { useState } from "react";
import Link from "next/link";
import DOMPurify from "isomorphic-dompurify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faComment } from "@fortawesome/free-solid-svg-icons";
import type { Post } from "@/app/_types/Post";
import AuthorLine from "@/app/_components/AuthorLine";
import CategoryBadge from "@/app/_components/CategoryBadge";
import CoverImage from "@/app/_components/CoverImage";
import LikeButton from "@/app/_components/LikeButton";

type Props = {
  post: Post;
  order?: number; // 何番目のカードか (出てくるタイミングをずらす)
};

const PostSummary: React.FC<Props> = (props) => {
  const { post, order = 0 } = props;
  // 自分が押した直後の状態。一覧が新しくなったら、そちらを優先する
  const [mine, setMine] = useState<{
    base: Post;
    liked: boolean;
    likeCount: number;
  } | null>(null);
  const like = mine?.base === post ? mine : post;

  // 改行・太字・斜体・下線のタグだけを許可してサニタイズ (XSS対策)
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });
  return (
    <article
      className="animate-rise rounded-2xl border border-line bg-panel px-4 pt-4 pb-2 transition hover:-translate-y-0.5 hover:border-mute"
      style={{ animationDelay: `${Math.min(order, 6) * 70}ms` }}
    >
      <AuthorLine author={post.author} createdAt={post.createdAt} />
      <Link href={`/posts/${post.id}`} className="group mt-3 block">
        <h2 className="text-lg font-bold break-words group-hover:underline">
          {post.title}
        </h2>
        <div
          className="mt-1 line-clamp-3 leading-relaxed break-words text-mute"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
        {post.coverImageURL && (
          <div className="mt-3">
            <CoverImage url={post.coverImageURL} alt="" />
          </div>
        )}
      </Link>
      <div className="mt-2 flex items-center gap-1">
        <div className="-ml-2.5 flex items-center">
          <LikeButton
            url={`/api/posts/${post.id}/like`}
            liked={like.liked}
            likeCount={like.likeCount}
            onChange={(next) => setMine({ base: post, ...next })}
          />
          <Link
            href={`/posts/${post.id}#comments`}
            aria-label={`コメント ${post.commentCount}件`}
            className="rounded-full px-2.5 py-1 text-sm text-mute hover:bg-line"
          >
            <FontAwesomeIcon icon={faComment} className="mr-1.5 opacity-50" />
            {post.commentCount}
          </Link>
        </div>
        <div className="ml-auto flex flex-wrap justify-end gap-1.5">
          {post.categories.map((category) => (
            <CategoryBadge key={category.id} name={category.name} />
          ))}
        </div>
      </div>
    </article>
  );
};

export default PostSummary;
