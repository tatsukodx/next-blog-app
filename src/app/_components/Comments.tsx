"use client";
import { useEffect, useState } from "react";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import type { Comment } from "@/app/_types/User";
import AuthorLine from "@/app/_components/AuthorLine";
import CommentForm from "@/app/_components/CommentForm";
import LikeButton from "@/app/_components/LikeButton";
import MentionText from "@/app/_components/MentionText";
import { ErrorMessage } from "@/app/_components/Status";
import { subButton } from "@/app/_components/styles";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";

// 開発モードでは useEffect が2回動くため、最初の依頼は使い回して1回にする
const firstRequests = new Map<string, Promise<Comment[]>>();

const loadOrAsk = async (url: string): Promise<Comment[]> => {
  const saved = await apiFetch<Comment[]>(url);
  return saved.some((c) => c.author.isAi)
    ? saved
    : apiFetch<Comment[]>(url, "POST");
};

// 新しいコメントを上にし、返信は元のコメントのすぐ下に (古い順で) 並べる
const toThreads = (comments: Comment[]): Comment[] => {
  const rootOf = (comment: Comment): Comment => {
    const parent = comments.find((c) => c.id === comment.replyTo?.id);
    return parent ? rootOf(parent) : comment;
  };
  return comments
    .filter((c) => !c.replyTo)
    .reverse()
    .flatMap((root) => comments.filter((c) => rootOf(c).id === root.id));
};

const smallButton =
  "cursor-pointer rounded-full px-2.5 py-1 text-sm text-mute hover:bg-line hover:text-fog";

// 記事のコメント欄。まだAIのコメントが無ければ、自動で書き込みに来る
const Comments: React.FC<{ postId: string }> = ({ postId }) => {
  const url = `/api/posts/${postId}/ai-comment`;
  const myUrl = `/api/posts/${postId}/comments`; // 自分のコメント用
  const [comments, setComments] = useState<Comment[]>([]);
  const [isWriting, setIsWriting] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null); // 返信を書いている相手のコメント
  const [waitingCount, setWaitingCount] = useState(0); // 自分のコメントへの返事待ちの数
  const [failed, setFailed] = useState<{ id: string; message: string } | null>(
    null,
  ); // 返事をもらえなかった自分のコメント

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

  // 自分のコメントに返事をもらう。待っている間も、画面はそのまま使える
  const askReply = async (commentId: string) => {
    setFailed(null);
    setWaitingCount((n) => n + 1);
    try {
      setComments(
        await apiFetch<Comment[]>(`${myUrl}/${commentId}/reply`, "POST"),
      );
    } catch (e) {
      setFailed({ id: commentId, message: toMessage(e) });
    } finally {
      setWaitingCount((n) => n - 1);
    }
  };

  const send = async (text: string, replyTo?: string) => {
    const saved = await apiFetch<{ id: string; comments: Comment[] }>(
      myUrl,
      "POST",
      { text, replyTo },
    );
    setComments(saved.comments);
    setReplyingTo(null);
    askReply(saved.id);
  };

  const remove = async (commentId: string) => {
    if (!window.confirm("このコメントを消しますか？")) return;
    setError(null);
    try {
      setComments(await apiFetch<Comment[]>(`${myUrl}/${commentId}`, "DELETE"));
      if (failed?.id === commentId) setFailed(null);
    } catch (e) {
      setError(toMessage(e));
    }
  };

  return (
    <section id="comments" className="mt-8">
      <h2 className="text-lg font-bold">コメント {comments.length}件</h2>
      <CommentForm label="コメントを書く" onSubmit={(text) => send(text)} />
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
                <MentionText text={comment.text} mentions={comment.mentions} />
              </p>
              <div className="mt-1 -ml-2.5 flex items-center gap-1">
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
                <button
                  type="button"
                  aria-expanded={replyingTo === comment.id}
                  onClick={() =>
                    setReplyingTo(replyingTo === comment.id ? null : comment.id)
                  }
                  className={smallButton}
                >
                  返信
                </button>
                {comment.author.id === "owner" && (
                  <button
                    type="button"
                    onClick={() => remove(comment.id)}
                    className={smallButton}
                  >
                    削除
                  </button>
                )}
              </div>
              {replyingTo === comment.id && (
                <CommentForm
                  label={`${comment.author.name}に返信`}
                  autoFocus
                  onSubmit={(text) => send(text, comment.id)}
                  onCancel={() => setReplyingTo(null)}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
      {(isWriting || waitingCount > 0) && (
        <div className="py-3 text-sm text-mute" role="status">
          <FontAwesomeIcon icon={faSpinner} className="mr-1.5 animate-spin" />
          {waitingCount > 0 ? "返事" : "コメント"}を待っています...
        </div>
      )}
      <ErrorMessage message={error} />
      {failed && (
        <div className="my-3 space-y-2">
          <ErrorMessage message={failed.message} />
          <button
            type="button"
            onClick={() => askReply(failed.id)}
            className={subButton}
          >
            もう一度、返事をもらう
          </button>
        </div>
      )}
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
