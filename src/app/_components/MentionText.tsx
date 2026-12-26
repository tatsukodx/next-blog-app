import Link from "next/link";
import type { Mention } from "@/app/_types/User";
import { profileHref, splitMentions } from "@/lib/mentions";

type Props = { text: string; mentions: Mention[] };

// 「@名前」をプロフィールへのリンクにした文章
const MentionText: React.FC<Props> = ({ text, mentions }) =>
  splitMentions(text, mentions).map((part, i) =>
    part.mention ? (
      <Link key={i} href={profileHref(part.mention.id)} className="mention">
        {part.text}
      </Link>
    ) : (
      part.text
    ),
  );

export default MentionText;
