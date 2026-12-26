"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import type { Post } from "@/app/_types/Post";
import dummyPosts from "@/app/_mocks/dummyPosts";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";
import DOMPurify from "isomorphic-dompurify";

const Page: React.FC = () => {
  const { id } = useParams() as { id: string };
  const [post, setPost] = useState<Post | null>(null);     // ← 追加
  const [isLoading, setIsLoading] = useState(true);        // ← 追加
  useEffect(() => {
    const timer = setTimeout(() => {
      const foundPost = dummyPosts.find((p) => p.id === id) || null;
      console.log("見つけた記事:", foundPost);   // ← 確認用
      setPost(foundPost);
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [id]);
  // ① 探している途中
  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  // ② 探したけど見つからなかった
  if (!post) {
    return <div>指定idの投稿の取得に失敗しました。</div>;
  }

  // ③ 見つかった → 本文を安全にしてから表示
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main>
      <div className="space-y-2">
        <div className="mb-2 text-2xl font-bold">{post.title}</div>
        <div>
          <Image
            src={post.coverImage.url}
            alt={post.title}
            width={post.coverImage.width}
            height={post.coverImage.height}
            preload
            className="rounded-xl"
          />
        </div>
        <div dangerouslySetInnerHTML={{ __html: safeHTML }} />
      </div>
    </main>
  );
};
export default Page;