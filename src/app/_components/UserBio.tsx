"use client";
import { useEffect, useState } from "react";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight } from "@fortawesome/free-solid-svg-icons";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";

// 開発モードでは useEffect が2回動くため、最初の依頼は使い回して1回にする
const firstRequests = new Map<string, Promise<{ bio: string }>>();

const requestBio = (userId: string) =>
  apiFetch<{ bio: string }>(`/api/users/${userId}/bio`, "POST");

type Props = { userId: string; initialBio: string };

// プロフィールの自己紹介。まだ無ければ、開いたときに本人 (AI) が書く
const UserBio: React.FC<Props> = ({ userId, initialBio }) => {
  const [bio, setBio] = useState(initialBio);
  const [isWriting, setIsWriting] = useState(!initialBio);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialBio) return;
    let ignore = false;
    const start = async () => {
      const request = firstRequests.get(userId) ?? requestBio(userId);
      firstRequests.set(userId, request);
      try {
        const result = await request;
        if (!ignore) setBio(result.bio);
      } catch (e) {
        if (!ignore) setError(toMessage(e));
      } finally {
        firstRequests.delete(userId);
        if (!ignore) setIsWriting(false);
      }
    };
    start();
    return () => {
      ignore = true;
    };
  }, [userId, initialBio]);

  const rewrite = async () => {
    setIsWriting(true);
    setError(null);
    try {
      setBio((await requestBio(userId)).bio);
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setIsWriting(false);
    }
  };

  return (
    <div className="mt-2" aria-live="polite">
      {bio && (
        <p className="leading-relaxed break-words whitespace-pre-wrap">{bio}</p>
      )}
      {error && <p className="text-sm text-red-300">{error}</p>}
      <button
        type="button"
        disabled={isWriting}
        onClick={rewrite}
        className="mt-1 cursor-pointer text-sm text-mute hover:text-fog disabled:cursor-wait"
      >
        <FontAwesomeIcon
          icon={faRotateRight}
          className={cn("mr-1.5", isWriting && "animate-spin")}
        />
        {isWriting ? "自己紹介を書いています..." : "自己紹介を書き直してもらう"}
      </button>
    </div>
  );
};

export default UserBio;
