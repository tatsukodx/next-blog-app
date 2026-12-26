"use client";
import { useState } from "react";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { apiFetch } from "@/app/_utils/apiClient";

type Like = { liked: boolean; likeCount: number };
type Props = Like & {
  url: string; // いいねを送る API
  onChange: (like: Like) => void;
};

// 記事とコメントで共通のいいねボタン。もう一度押すと取り消す
const LikeButton: React.FC<Props> = ({ url, liked, likeCount, onChange }) => {
  const [isSending, setIsSending] = useState(false);
  const [burst, setBurst] = useState(0); // 押すたびに増やし、泡をはじけさせる

  const handleClick = async () => {
    setIsSending(true);
    try {
      const next = await apiFetch<Like>(url, "POST");
      if (next.liked) setBurst((n) => n + 1);
      onChange(next);
    } catch (e) {
      console.error(e); // 失敗したら、数字を変えずに元のまま残す
    } finally {
      setIsSending(false);
    }
  };

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={`いいね ${likeCount}件`}
      disabled={isSending}
      onClick={handleClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-sm tabular-nums hover:bg-pink-400/10",
        liked ? "font-bold text-pink-400" : "text-mute",
      )}
    >
      <span key={`heart-${burst}`} className="relative inline-flex">
        <FontAwesomeIcon
          icon={faHeart}
          className={cn(!liked && "opacity-50", burst > 0 && "animate-pop")}
        />
        {burst > 0 &&
          [0, 60, 120, 180, 240, 300].map((angle) => (
            <span
              key={angle}
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 -mt-1 -ml-1 size-2 animate-burst rounded-full border-2 border-pink-400"
              style={{ "--angle": `${angle}deg` } as React.CSSProperties}
            />
          ))}
      </span>
      {/* key が変わると作り直されるので、数字が変わるたびに動く */}
      <span key={`count-${likeCount}`} className="animate-bump">
        {likeCount}
      </span>
    </button>
  );
};

export default LikeButton;
