import DOMPurify from "isomorphic-dompurify";
import type { Post } from "@/app/_types/Post";
import {
  findHashtags,
  hashtagHref,
  replaceHashtags,
  splitLastHashtags,
} from "@/lib/hashtags";
import { splitImages } from "@/lib/postImages";
import { profileHref, splitMentions } from "@/lib/mentions";

type Props = {
  post: Pick<Post, "content" | "mentions" | "categories">;
  isFull?: boolean; // 記事ページなら true。リンクを押せるようにし、画像も出す
  className: string;
};

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeQuotes = (text: string) =>
  text.replace(/"/g, "&quot;").replace(/[<>]/g, "");

// 最後に並んだ # を除いた本文と、本文の中に出てこない #
export const splitContent = (post: Pick<Post, "content" | "categories">) => {
  const names = post.categories.map((c) => c.name);
  const body = splitLastHashtags(post.content, names);
  const written = findHashtags(body);
  return { body, otherTags: names.filter((n) => !written.includes(n)) };
};

// 記事の本文。許可したタグだけを残し (XSS対策)、「@名前」と「#」に色を付ける
const PostContent: React.FC<Props> = ({ post, isFull, className }) => {
  const safeHTML = DOMPurify.sanitize(splitContent(post).body, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
    ALLOWED_ATTR: [],
  });
  const people = post.mentions.map((m) => ({
    id: m.id,
    name: escapeHtml(m.name),
  }));
  const names = post.categories.map((c) => c.name);
  const decorate = (text: string, kind: string, href: string) =>
    isFull
      ? `<a class="${kind}" href="${href}">${text}</a>`
      : `<span class="${kind}">${text}</span>`;
  const toHtml = (part: string) =>
    splitMentions(part, people)
      .map(({ text, mention }) =>
        mention
          ? decorate(
              text,
              "mention",
              profileHref(encodeURIComponent(mention.id)),
            )
          : replaceHashtags(text, (name, whole) =>
              names.includes(name)
                ? decorate(whole, "hashtag", hashtagHref(name))
                : whole,
            ),
      )
      .join("");
  const html = splitImages(safeHTML)
    .map((part) => {
      if ("text" in part) return toHtml(part.text);
      return isFull
        ? `<img src="${part.url}" alt="${escapeQuotes(part.alt)}" class="post-image" loading="lazy">`
        : " ";
    })
    .join("");
  return (
    <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
  );
};

export default PostContent;
