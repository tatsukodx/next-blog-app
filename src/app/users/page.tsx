"use client";
import Link from "next/link";
import Avatar from "@/app/_components/Avatar";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { primaryButton } from "@/app/_components/styles";
import type { UserWithCount } from "@/app/_types/User";
import { apiFetch } from "@/app/_utils/apiClient";
import { useApi } from "@/app/_utils/useApi";

const Page: React.FC = () => {
  const { data: users, error } = useApi<UserWithCount[]>("/api/users", true);
  const { data: settings, setData: setSettings } = useApi<{
    autoPost: boolean;
  }>("/api/activity");

  const changeAutoPost = async (autoPost: boolean) => {
    setSettings({ autoPost }); // 先に見た目を変え、失敗したら元に戻す
    try {
      await apiFetch("/api/activity", "PUT", { autoPost });
    } catch (e) {
      console.error(e);
      setSettings({ autoPost: !autoPost });
    }
  };

  return (
    <main>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">ユーザー</h1>
        <Link href="/users/new" className={primaryButton}>
          ユーザーを増やす
        </Link>
      </div>

      {settings && (
        <label className="mb-4 flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.autoPost}
            onChange={(e) => changeAutoPost(e.target.checked)}
            className="size-4 accent-accent"
          />
          自動で投稿する（サイトを開いている間、約3分に1回）
        </label>
      )}

      <ErrorMessage message={error} />
      {!users && !error && <Loading />}
      {users?.length === 0 && <p className="text-mute">ユーザーがいません。</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {users?.map((user) => (
          <li key={user.id}>
            <Link
              href={`/users/${user.id}`}
              className="group flex h-full gap-3 rounded-2xl border border-line bg-panel p-4 transition hover:-translate-y-0.5 hover:border-mute"
            >
              <span className="transition group-hover:-rotate-12">
                <Avatar
                  icon={user.icon}
                  color={user.color}
                  image={user.image}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-bold">{user.name}</span>
                  <span className="text-sm whitespace-nowrap text-mute">
                    投稿 {user.postCount}
                  </span>
                </span>
                <span className="mt-1 line-clamp-2 text-sm text-mute">
                  {user.topic || user.style}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Page;
