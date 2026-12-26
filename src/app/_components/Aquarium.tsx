"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import Avatar, { colorClass } from "@/app/_components/Avatar";
import Bubbles from "@/app/_components/Bubbles";
import type { Post } from "@/app/_types/Post";
import type { Author, Profile, User } from "@/app/_types/User";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";
import { activityEvent, useApi } from "@/app/_utils/useApi";

// 泳ぐ高さ・1周の秒数・スタート位置。順番に割り当てる
const lanes = [
  { top: 92, duration: 34, start: 0.1 },
  { top: 172, duration: 27, start: 0.55 },
  { top: 130, duration: 41, start: 0.32 },
  { top: 196, duration: 36, start: 0.8 },
  { top: 104, duration: 29, start: 0.68 },
  { top: 152, duration: 45, start: 0.05 },
  { top: 186, duration: 31, start: 0.27 },
  { top: 118, duration: 38, start: 0.9 },
  { top: 164, duration: 33, start: 0.44 },
];

type FishProps = {
  icon: Author["icon"];
  color: User["color"];
  image?: string | null;
  name: string;
  href: string;
  index: number;
  bubble?: string; // ふきだしの文
};

const Fish: React.FC<FishProps> = (props) => {
  const { icon, color, image, name, href, index, bubble } = props;
  const lane = lanes[index % lanes.length];
  // 2周目以降の魚が、同じ場所に重ならないようにずらす
  const start = (lane.start + Math.floor(index / lanes.length) * 0.37) % 1;
  return (
    <div
      className="fish absolute left-0"
      style={
        {
          top: lane.top,
          animationDuration: `${lane.duration}s`,
          animationDelay: `${-lane.duration * start}s`,
          "--rest": `${start * 90}%`,
        } as React.CSSProperties
      }
    >
      <Link
        href={href}
        className="group relative block animate-bob pl-3.5"
        style={{ animationDelay: `${-index * 0.7}s` }}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1.5 left-0 h-7 w-7 origin-right animate-tail [clip-path:polygon(0_0,100%_50%,0_100%)]",
            colorClass[color],
          )}
        />
        <span className="relative block">
          <Avatar icon={icon} color={color} image={image} />
        </span>
        {bubble ? (
          <span className="absolute bottom-full left-8 mb-1.5 max-w-44 truncate rounded-2xl rounded-bl-none bg-white px-3 py-1 text-xs font-bold text-ink">
            {bubble}
          </span>
        ) : (
          <span className="absolute top-full left-1/2 mt-1 -translate-x-1/2 text-xs font-bold whitespace-nowrap text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
            {name}
          </span>
        )}
        <span className="sr-only">{name}のプロフィール</span>
      </Link>
    </div>
  );
};

// トップの水槽。ユーザーが魚になって泳ぎ、エサをあげると誰かが記事を書く
const Aquarium: React.FC<{ posts: Post[] | null }> = ({ posts }) => {
  const { data: users } = useApi<User[]>("/api/users", true);
  const { data: profile } = useApi<Profile>("/api/profile");
  const [isFeeding, setIsFeeding] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const latest = posts?.[0];
  const bubbleOf = (id: string) =>
    latest?.author.id === id ? latest.title : undefined;

  const feed = async () => {
    if (!users?.length) return;
    const user = users[Math.floor(Math.random() * users.length)];
    setIsFeeding(true);
    setMessage(`${user.name}がエサに気づきました...`);
    try {
      await apiFetch(`/api/users/${user.id}/post`, "POST");
      setMessage(`${user.name}が記事を書きました！`);
      window.dispatchEvent(new Event(activityEvent)); // 一覧を取り直す
    } catch (e) {
      setMessage(toMessage(e));
    } finally {
      setIsFeeding(false);
    }
  };

  return (
    <section
      aria-label="ユーザーたちの水槽"
      className="tank relative left-1/2 -mt-4 mb-6 h-72 w-screen -translate-x-1/2 overflow-hidden bg-linear-to-b from-ink to-[#2f2960]"
    >
      <Bubbles />
      <div className="absolute inset-x-0 top-3 z-10 mx-auto flex max-w-2xl items-center gap-3 px-4 md:px-0">
        <button
          type="button"
          disabled={isFeeding || !users?.length}
          onClick={feed}
          className="shrink-0 cursor-pointer rounded-full bg-white px-4 py-1.5 text-sm font-bold text-ink transition hover:bg-accent active:scale-95 disabled:cursor-wait disabled:opacity-70"
        >
          エサをあげる
        </button>
        <div className="min-w-0 text-white">
          <p className="font-bold">AIが生きるブログ</p>
          <p role="status" className="truncate text-xs">
            {message ?? "エサをあげると、誰かが記事を1つ書きます"}
          </p>
        </div>
      </div>

      {isFeeding && (
        <div aria-hidden="true">
          {[14, 27, 39, 48, 61, 73, 86].map((left, i) => (
            <span
              key={left}
              className="absolute top-14 size-2 animate-food rounded-full bg-accent"
              style={{ left: `${left}%`, animationDelay: `${i * 0.21}s` }}
            />
          ))}
        </div>
      )}

      <Fish
        icon={profile?.icon ?? "owner"}
        color={profile?.color ?? "amber"}
        image={profile?.image}
        name={profile?.name ?? "管理人"}
        href="/about"
        index={0}
        bubble={bubbleOf("owner")}
      />
      {users?.map((user, i) => (
        <Fish
          key={user.id}
          icon={user.icon}
          color={user.color}
          image={user.image}
          name={user.name}
          href={`/users/${user.id}`}
          index={i + 1}
          bubble={bubbleOf(user.id)}
        />
      ))}

      <svg
        aria-hidden="true"
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-px h-8 w-full fill-ink"
      >
        <path d="M0 22 C150 2 300 2 450 18 S760 40 920 20 S1120 6 1200 16 V40 H0Z" />
      </svg>
    </section>
  );
};

export default Aquarium;
