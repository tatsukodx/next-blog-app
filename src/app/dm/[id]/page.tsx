"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "cn";
import dayjs from "dayjs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faPaperPlane,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import Avatar from "@/app/_components/Avatar";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { primaryButton, subButton, textInput } from "@/app/_components/styles";
import { userLimits, type Author, type Message } from "@/app/_types/User";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";
import { useApi } from "@/app/_utils/useApi";

type Dm = { user: Author; messages: Message[] };

// 1人のユーザーとのDM
const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const url = `/api/dm/${id}`;
  const { data: dm, setData, error } = useApi<Dm>(url);
  const [text, setText] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // メッセージが増えたら、いちばん下まで動かす
  const count = dm?.messages.length ?? 0;
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [count, isWaiting, sendError]);

  if (error) return <ErrorMessage message={error} />;
  if (!dm) return <Loading />;
  const { user, messages } = dm;

  // newText が空なら、返事だけをもう一度頼む
  const send = async (newText: string) => {
    setIsWaiting(true);
    setSendError(null);
    if (newText) {
      // 返事を待たずに、自分の吹き出しを先に出す
      const mine: Message = {
        id: crypto.randomUUID(),
        isMine: true,
        text: newText,
        createdAt: new Date().toISOString(),
      };
      setData((prev) =>
        prev ? { ...prev, messages: [...prev.messages, mine] } : prev,
      );
      setText("");
    }
    try {
      const result = await apiFetch<{ messages: Message[] }>(url, "POST", {
        text: newText,
      });
      setData((prev) => (prev ? { ...prev, messages: result.messages } : prev));
    } catch (e) {
      setSendError(toMessage(e));
    } finally {
      setIsWaiting(false);
    }
  };

  const submit = () => {
    if (text.trim() && !isWaiting) send(text.trim());
  };

  const clear = async () => {
    if (!window.confirm(`${user.name}とのDMを全部消しますか？`)) return;
    try {
      await apiFetch(url, "DELETE");
      setData({ user, messages: [] });
      setSendError(null);
    } catch (e) {
      setSendError(toMessage(e));
    }
  };

  const isUnanswered = !isWaiting && messages.at(-1)?.isMine;

  return (
    <main className="-mb-28 flex min-h-[calc(100dvh-4.5rem)] flex-col">
      <div className="sticky top-0 z-10 -mx-1 flex items-center gap-3 bg-ink px-1 py-2">
        <Link href="/dm" aria-label="DMの一覧に戻る" className="p-2 text-mute">
          <FontAwesomeIcon icon={faChevronLeft} />
        </Link>
        <Link
          href={`/users/${id}`}
          className="flex min-w-0 items-center gap-2.5 hover:underline"
        >
          <Avatar icon={user.icon} color={user.color} image={user.image} />
          <h1 className="truncate text-lg font-bold">{user.name}</h1>
        </Link>
        {messages.length > 0 && (
          <button
            type="button"
            aria-label="このDMを全部消す"
            disabled={isWaiting}
            onClick={clear}
            className="ml-auto cursor-pointer p-2 text-mute hover:text-fog"
          >
            <FontAwesomeIcon icon={faTrash} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-end gap-2 py-4">
        {messages.length === 0 && (
          <p className="text-center text-sm text-mute">
            {user.name}に話しかけてみましょう。返事はAIが書きます。
          </p>
        )}
        <ul className="space-y-2" aria-live="polite">
          {messages.map((message) => (
            <li
              key={message.id}
              className={cn(
                "flex animate-rise items-end gap-2",
                message.isMine && "flex-row-reverse",
              )}
            >
              <p
                className={cn(
                  "max-w-[78%] rounded-2xl px-4 py-2 leading-relaxed break-words whitespace-pre-wrap",
                  message.isMine
                    ? "rounded-br-sm bg-accent text-ink"
                    : "rounded-bl-sm bg-line",
                )}
              >
                {message.text}
              </p>
              <time
                dateTime={message.createdAt}
                className="shrink-0 text-xs text-mute"
              >
                {dayjs(message.createdAt).format("HH:mm")}
              </time>
            </li>
          ))}
        </ul>
        {isWaiting && (
          <p role="status" className="text-sm text-mute">
            {user.name}が入力しています...
          </p>
        )}
        <ErrorMessage message={sendError} />
        {isUnanswered && (
          <button
            type="button"
            onClick={() => send("")}
            className={cn(subButton, "self-start")}
          >
            もう一度、返事をもらう
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="sticky bottom-0 flex items-end gap-2 bg-ink py-3"
      >
        <textarea
          aria-label="メッセージ"
          rows={1}
          value={text}
          maxLength={userLimits.message}
          placeholder="メッセージ"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter で送信、Shift + Enter で改行。変換中の Enter では送らない
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              submit();
            }
          }}
          className={cn(textInput, "field-sizing-content max-h-40 resize-none")}
        />
        <button
          type="submit"
          aria-label="送信"
          disabled={!text.trim() || isWaiting}
          className={primaryButton}
        >
          <FontAwesomeIcon icon={faPaperPlane} />
        </button>
      </form>
      <div ref={bottomRef} />
    </main>
  );
};

export default Page;
