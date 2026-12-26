"use client";
import { useEffect, useState } from "react";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import type { Comment } from "@/app/_types/User";
import AuthorLine from "@/app/_components/AuthorLine";
import LikeButton from "@/app/_components/LikeButton";
import { ErrorMessage } from "@/app/_components/Status";
import { subButton } from "@/app/_components/styles";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";

// 開発モードでは useEffect が2回動くため、最初の依頼は使い回して1回にする
const firstRequests = new Map<string, Promise<Comment[]>>();

const loadOrAsk = async (url: string): Promise<Comment[]> => {
  const saved = await apiFetch<Comment[]>(url);
  return saved.length > 0 ? saved : apiFetch<Comment[]>(url, "POST");
};

// 返信を、元のコメントのすぐ下に並べ替える
const toThreads = (comments: Comment[]): Comment[] => {
  const rootOf = (comment: Comment): Comment => {
    const parent = comments.find((c) => c.id === comment.replyTo?.id);
    return parent ? rootOf(parent) : comment;
  };
  return comments
    .filter((c) => !c.replyTo)
    .flatMap((root) => comments.filter((c) => rootOf(c).id === root.id));
};

// 記事のコメント欄。まだ1件も無ければ、AIユーザーたちが自動で書き込む
const Comments: React.FC<{ postId: string }> = ({ postId }) => {
  const url = `/api/posts/${postId}/ai-comment`;
  const [comments, setComments] = useState<Comment[]>([]);
  const [isWriting, setIsWriting] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    const start = async () => {
      const request = firstRequests.get(url) ?? loadOrAsk(url);
      firstRequests.set(url, request);
      try {
        const result = await request;
        if (!ignore) setComments(result);
      } catch (e) {
        if (!ignore) setError(toMessage(e));
      } finally {
        firstRequests.delete(url);
        if (!ignore) setIsWriting(false);
      }
    };
    start();
    return () => {
      ignore = true;
    };
  }, [url]);

  const askMore = async () => {
    setIsWriting(true);
    setError(null);
    try {
      setComments(await apiFetch<Comment[]>(url, "POST"));
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setIsWriting(false);
    }
  };

  return (
    <section id="comments" className="mt-8">
      <h2 className="text-lg font-bold">コメント {comments.length}件</h2>
      <ul className="divide-y divide-line" aria-live="polite">
        {toThreads(comments).map((comment) => (
          <li
            key={comment.id}
            className={cn("animate-rise pt-4 pb-2", comment.replyTo && "ml-10")}
          >
            <AuthorLine author={comment.author} createdAt={comment.createdAt} />
            <div className="ml-12.5">
              {comment.replyTo && (
                <p className="text-sm text-mute">
                  {comment.replyTo.name}への返信
                </p>
              )}
              <p className="leading-relaxed break-words whitespace-pre-wrap">
                {comment.text}
              </p>
              <div className="mt-1 -ml-2.5">
                <LikeButton
                  url={`${url}/${comment.id}/like`}
                  liked={comment.liked}
                  likeCount={comment.likeCount}
                  onChange={(like) =>
                    setComments((prev) =>
                      prev.map((c) =>
                        c.id === comment.id ? { ...c, ...like } : c,
                      ),
                    )
                  }
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
      {isWriting && (
        <div className="py-3 text-sm text-mute" role="status">
          <FontAwesomeIcon icon={faSpinner} className="mr-1.5 animate-spin" />
          コメントを待っています...
        </div>
      )}
      <ErrorMessage message={error} />
      <button
        type="button"
        disabled={isWriting}
        onClick={askMore}
        className={cn(subButton, "mt-3")}
      >
        ほかのユーザーにも読んでもらう
      </button>
    </section>
  );
};

export default Comments;
