"use client";
import { useState } from "react";
import IconFields from "@/app/_components/IconFields";
import PostList from "@/app/_components/PostList";
import ProfileCard from "@/app/_components/ProfileCard";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { primaryButton, subButton, textInput } from "@/app/_components/styles";
import type { Post } from "@/app/_types/Post";
import { profileLimits, userIcons, type Profile } from "@/app/_types/User";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";
import { activityEvent, useApi } from "@/app/_utils/useApi";

const ownerIcons = ["owner", ...userIcons] as const;

// 自分 (管理人) のプロフィール画面
const Page: React.FC = () => {
  const { data: profile, setData, error } = useApi<Profile>("/api/profile");
  const { data: allPosts, error: postsError } = useApi<Post[]>(
    "/api/posts",
    true,
  );
  const [draft, setDraft] = useState<Profile | null>(null); // null は編集していない
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (error) return <ErrorMessage message={error} />;
  if (!profile) return <Loading />;

  const posts = allPosts?.filter((p) => p.author.id === "owner");

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    try {
      setData(await apiFetch<Profile>("/api/profile", "PUT", draft));
      setDraft(null);
      window.dispatchEvent(new Event(activityEvent)); // 記事の名前も更新する
    } catch (err) {
      setSaveError(toMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main>
      <ProfileCard
        // 編集中は、選んだアイコンや名前をその場で映す
        author={{ ...(draft ?? profile), isAi: false }}
        posts={posts}
      >
        {draft ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-5">
            <div>
              <label htmlFor="name" className="mb-1 block font-bold">
                名前
              </label>
              <input
                id="name"
                type="text"
                value={draft.name}
                maxLength={profileLimits.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className={textInput}
              />
            </div>
            <div>
              <label htmlFor="bio" className="mb-1 block font-bold">
                自己紹介
              </label>
              <textarea
                id="bio"
                rows={4}
                value={draft.bio}
                maxLength={profileLimits.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                className={textInput}
              />
            </div>
            <IconFields
              icons={ownerIcons}
              value={draft}
              onChange={(patch) => {
                setDraft((prev) => prev && { ...prev, ...patch });
                setSaveError(null);
              }}
              onError={setSaveError}
            />
            <ErrorMessage message={saveError} />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isSaving}
                className={primaryButton}
              >
                {isSaving ? "保存中..." : "保存"}
              </button>
              <button
                type="button"
                onClick={() => setDraft(null)}
                className={subButton}
              >
                やめる
              </button>
            </div>
          </form>
        ) : (
          <>
            <p className="mt-2 leading-relaxed break-words whitespace-pre-wrap">
              {profile.bio}
            </p>
            <button
              type="button"
              onClick={() => {
                setSaveError(null);
                setDraft(profile);
              }}
              className={`${subButton} mt-4`}
            >
              プロフィールを編集
            </button>
          </>
        )}
      </ProfileCard>

      <h2 className="mt-6 mb-3 text-lg font-bold">投稿</h2>
      <PostList
        posts={posts}
        error={postsError}
        emptyText="まだ投稿がありません。右下の「投稿する」から書けます。"
      />
    </main>
  );
};

export default Page;
