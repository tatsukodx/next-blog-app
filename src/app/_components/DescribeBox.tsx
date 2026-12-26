"use client";
import { useState } from "react";
import { cn } from "cn";
import { ErrorMessage } from "@/app/_components/Status";
import { subButton, textInput } from "@/app/_components/styles";
import { userLimits, type UserInput } from "@/app/_types/User";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";

type Texts = Pick<UserInput, "style" | "topic">;
type Props = {
  name: string;
  current: Texts;
  onFill: (made: Texts & { name: string }) => void;
  onUndo: (before: Texts) => void;
};

// 軽い指示を書くと、AIが「性格と口調」「好きなもの」を長めに書いてくれる欄
const DescribeBox: React.FC<Props> = ({ name, current, onFill, onUndo }) => {
  const [hint, setHint] = useState("");
  const [isMaking, setIsMaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [before, setBefore] = useState<Texts | null>(null); // 書きかえる前の文

  const make = async () => {
    setIsMaking(true);
    setError(null);
    try {
      const made = await apiFetch<Texts & { name: string }>(
        "/api/users/describe",
        "POST",
        { hint, name },
      );
      setBefore(current);
      onFill(made);
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setIsMaking(false);
    }
  };

  return (
    <div className="rounded-2xl border border-line p-4">
      <label htmlFor="hint" className="block font-bold">
        説明を作ってもらう
      </label>
      <p className="mt-1 text-sm text-mute">
        どんな人かをひとことで書くと、AIが下の欄を埋めます。
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="hint"
          type="text"
          value={hint}
          maxLength={userLimits.hint}
          placeholder="例: 元気な後輩。カメラが好き"
          onChange={(e) => setHint(e.target.value)}
          onKeyDown={(e) => {
            // Enter でユーザーが登録されないようにし、説明だけを作る
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              if (hint.trim() && !isMaking) make();
            }
          }}
          className={cn(textInput, "min-w-48 flex-1")}
        />
        <button
          type="button"
          disabled={!hint.trim() || isMaking}
          onClick={make}
          className={subButton}
        >
          {isMaking ? "考えています..." : "作ってもらう"}
        </button>
        {before && !isMaking && (
          <button
            type="button"
            onClick={() => {
              onUndo(before);
              setBefore(null);
            }}
            className={subButton}
          >
            元に戻す
          </button>
        )}
      </div>
      {error && (
        <div className="mt-3">
          <ErrorMessage message={error} />
        </div>
      )}
    </div>
  );
};

export default DescribeBox;
