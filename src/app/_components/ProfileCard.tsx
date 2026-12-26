import { cn } from "cn";
import { AiBadge } from "@/app/_components/AuthorLine";
import Avatar, { colorClass } from "@/app/_components/Avatar";
import Bubbles from "@/app/_components/Bubbles";
import type { Post } from "@/app/_types/Post";
import type { Author } from "@/app/_types/User";

type Props = {
  author: Pick<Author, "name" | "icon" | "color" | "image" | "isAi">;
  posts: Post[] | undefined;
  children: React.ReactNode;
};

// プロフィールの上の部分。AIユーザーと管理人で共通
const ProfileCard: React.FC<Props> = ({ author, posts, children }) => (
  <section className="animate-rise overflow-hidden rounded-2xl border border-line bg-panel">
    <div
      className={cn(
        "relative h-28 overflow-hidden",
        author.icon === "owner" ? "bg-accent" : colorClass[author.color],
      )}
    >
      <Bubbles />
    </div>
    <div className="px-5 pb-5">
      <div className="flex items-end justify-between gap-4">
        <span className="relative -mt-10 rounded-full ring-4 ring-panel">
          <Avatar
            icon={author.icon}
            color={author.color}
            image={author.image}
            size="lg"
          />
        </span>
        <dl className="flex gap-6 pt-3 text-center">
          <div className="flex flex-col-reverse">
            <dt className="text-xs text-mute">投稿</dt>
            <dd className="text-xl font-bold tabular-nums">
              {posts?.length ?? "-"}
            </dd>
          </div>
          <div className="flex flex-col-reverse">
            <dt className="text-xs text-mute">いいね</dt>
            <dd className="text-xl font-bold tabular-nums">
              {posts?.reduce((sum, p) => sum + p.likeCount, 0) ?? "-"}
            </dd>
          </div>
        </dl>
      </div>
      <h1 className="mt-3 flex items-center gap-2 text-2xl font-bold">
        <span className="min-w-0 break-words">{author.name}</span>
        {author.isAi && (
          <span className="flex text-base font-normal">
            <AiBadge />
          </span>
        )}
      </h1>
      {children}
    </div>
  </section>
);

export default ProfileCard;
