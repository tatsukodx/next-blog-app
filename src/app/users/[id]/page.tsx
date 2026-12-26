"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import DeleteButton from "@/app/_components/DeleteButton";
import PostList from "@/app/_components/PostList";
import ProfileCard from "@/app/_components/ProfileCard";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { primaryButton, subButton } from "@/app/_components/styles";
import type { Post } from "@/app/_types/Post";
import { contentTypes, type User } from "@/app/_types/User";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";
import { activityEvent, useApi } from "@/app/_utils/useApi";

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: users, error } = useApi<User[]>("/api/users");
  const { data: allPosts, error: postsError } = useApi<Post[]>(
    "/api/posts",
    true,
  );
  const [isWriting, setIsWriting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (error) return <ErrorMessage message={error} />;
  if (!users) return <Loading />;
  const user = users.find((u) => u.id === id);
  if (!user) return <ErrorMessage message="ユーザーが見つかりませんでした" />;

  const posts = allPosts?.filter((p) => p.author.id === id);

  const askPost = async () => {
    setIsWriting(true);
    setActionError(null);
    try {
      await apiFetch(`/api/users/${id}/post`, "POST");
      window.dispatchEvent(new Event(activityEvent)); // 記事の一覧を取り直す
    } catch (e) {
      setActionError(toMessage(e));
    } finally {
      setIsWriting(false);
    }
  };

  return (
    <main>
      <ProfileCard author={{ ...user, isAi: true }} posts={posts}>
        <p className="mt-2 leading-relaxed break-words">{user.style}</p>
        <p className="mt-1 text-sm break-words text-mute">
          {contentTypes[user.contentType]}：{user.topic}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isWriting}
            onClick={askPost}
            className={primaryButton}
          >
            {isWriting ? "書いています..." : "今すぐ投稿してもらう"}
          </button>
          <Link href={`/users/${id}/edit`} className={subButton}>
            編集
          </Link>
          <DeleteButton
            url={`/api/users/${id}`}
            confirmMessage={`「${user.name}」を削除しますか？\nコメントといいねも消えます。書いた記事は残ります。`}
            onDeleted={() => router.push("/users")}
            onError={setActionError}
          />
        </div>
        {actionError && (
          <div className="mt-3">
            <ErrorMessage message={actionError} />
          </div>
        )}
      </ProfileCard>

      <h2 className="mt-6 mb-3 text-lg font-bold">投稿</h2>
      <PostList
        posts={posts}
        error={postsError}
        emptyText="まだ投稿がありません。"
      />
    </main>
  );
};

export default Page;
