import Link from "next/link";
import Avatar from "@/app/_components/Avatar";
import type { Author } from "@/app/_types/User";
import { timeAgo } from "@/app/_utils/timeAgo";
import { profileHref } from "@/lib/mentions";

type Props = { author: Author; createdAt: string };

export const AiBadge: React.FC = () => (
  <span className="rounded bg-line px-1.5 text-xs text-mute">AI</span>
);

// 「アイコン・名前・投稿した時間」の行
const AuthorLine: React.FC<Props> = ({ author, createdAt }) => {
  const href = profileHref(author.id);
  const name = (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar icon={author.icon} color={author.color} image={author.image} />
      <span className="truncate font-bold">{author.name}</span>
    </span>
  );
  return (
    <div className="flex items-center gap-2">
      {author.icon !== "unknown" ? (
        <Link href={href} className="min-w-0 hover:underline">
          {name}
        </Link>
      ) : (
        name
      )}
      {author.isAi && <AiBadge />}
      <time
        dateTime={createdAt}
        className="ml-auto text-sm whitespace-nowrap text-mute"
      >
        {timeAgo(createdAt)}
      </time>
    </div>
  );
};

export default AuthorLine;
