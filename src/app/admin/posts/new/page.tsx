"use client";
import { useRouter } from "next/navigation";
import PostForm from "@/app/_components/PostForm";
import { apiFetch } from "@/app/_utils/apiClient";
import type { PostInput } from "@/lib/validators";

const emptyPost: PostInput = {
  title: "",
  content: "",
  coverImageURL: "",
  categoryIds: [],
};

const Page: React.FC = () => {
  const router = useRouter();

  const createPost = async (input: PostInput) => {
    const post = await apiFetch<{ id: string }>(
      "/api/admin/posts",
      "POST",
      input,
    );
    router.push(`/posts/${post.id}`); // 作った記事のページへ移動
  };

  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">投稿記事の新規作成</h1>
      <PostForm
        initial={emptyPost}
        submitLabel="記事を作成"
        onSubmit={createPost}
      />
    </main>
  );
};

export default Page;
