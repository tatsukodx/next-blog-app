"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Post } from "@/app/_types/Post";
import DeleteButton from "@/app/_components/DeleteButton";
import PostForm from "@/app/_components/PostForm";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { apiFetch } from "@/app/_utils/apiClient";
import { useApi } from "@/app/_utils/useApi";
import { addHashtags } from "@/lib/hashtags";
import type { PostInput } from "@/lib/validators";

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: post, error } = useApi<Post>(`/api/posts/${id}`);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (error) return <ErrorMessage message={error} />;
  if (!post) return <Loading />;

  const updatePost = async (input: PostInput) => {
    await apiFetch(`/api/admin/posts/${id}`, "PUT", input);
    router.push("/admin/posts");
  };

  return (
    <main>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">投稿記事の編集</h1>
        <DeleteButton
          url={`/api/admin/posts/${id}`}
          confirmMessage={`記事「${post.title}」を削除しますか？`}
          onDeleted={() => router.push("/admin/posts")}
          onError={setDeleteError}
        />
      </div>
      <ErrorMessage message={deleteError} />
      <PostForm
        initial={{
          title: post.title,
          // 本文に書かれていない # も、ここで直せるように書き足す
          content: addHashtags(
            post.content,
            post.categories.map((c) => c.name),
          ),
          coverImageURL: post.coverImageURL,
        }}
        submitLabel="変更を保存"
        onSubmit={updatePost}
      />
    </main>
  );
};

export default Page;
