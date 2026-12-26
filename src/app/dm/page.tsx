"use client";
import Link from "next/link";
import Avatar from "@/app/_components/Avatar";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import type { Conversation } from "@/app/_types/User";
import { timeAgo } from "@/app/_utils/timeAgo";
import { useApi } from "@/app/_utils/useApi";

const Page: React.FC = () => {
  const { data: conversations, error } = useApi<Conversation[]>("/api/dm");

  return (
    <main>
      <h1 className="mb-3 text-2xl font-bold">DM</h1>
      <ErrorMessage message={error} />
      {!conversations && !error && <Loading />}
      {conversations?.length === 0 && (
        <p className="text-mute">話せるユーザーがいません。</p>
      )}
      <ul className="divide-y divide-line">
        {conversations?.map(({ user, last }) => (
          <li key={user.id}>
            <Link
              href={`/dm/${user.id}`}
              className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-panel"
            >
              <Avatar icon={user.icon} color={user.color} image={user.image} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-bold">{user.name}</span>
                  {last && (
                    <span className="text-sm whitespace-nowrap text-mute">
                      {timeAgo(last.createdAt)}
                    </span>
                  )}
                </span>
                <span className="block truncate text-sm text-mute">
                  {last
                    ? `${last.isMine ? "自分: " : ""}${last.text}`
                    : "まだ話していません"}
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
