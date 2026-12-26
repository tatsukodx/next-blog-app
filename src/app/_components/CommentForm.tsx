"use client";
import { useState } from "react";
import MentionTextarea from "@/app/_components/MentionTextarea";
import { ErrorMessage } from "@/app/_components/Status";
import { primaryButton, subButton } from "@/app/_components/styles";
import { userLimits } from "@/app/_types/User";
import { toMessage } from "@/app/_utils/apiClient";

type Props = {
  label: string;
  autoFocus?: boolean;
  onSubmit: (text: string) => Promise<void>;
  onCancel?: () => void;
};

// 自分のコメントや返信を書く欄
const CommentForm: React.FC<Props> = (props) => {
  const { label, autoFocus, onSubmit, onCancel } = props;
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!text.trim() || isSending) return;
    setIsSending(true);
    setError(null);
    try {
      await onSubmit(text.trim());
      setText("");
    } catch (err) {
      setError(toMessage(err));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-2">
      <MentionTextarea
        aria-label={label}
        placeholder={`${label}（@で呼びかけ）`}
        rows={2}
        value={text}
        autoFocus={autoFocus}
        maxLength={userLimits.comment}
        onValueChange={setText}
        className="field-sizing-content min-h-16"
      />
      <ErrorMessage message={error} />
      <div className="flex justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className={subButton}>
            やめる
          </button>
        )}
        <button
          type="submit"
          disabled={!text.trim() || isSending}
          className={primaryButton}
        >
          {isSending ? "送信中..." : "送信"}
        </button>
      </div>
    </form>
  );
};

export default CommentForm;
