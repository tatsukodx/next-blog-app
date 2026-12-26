"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import Avatar from "@/app/_components/Avatar";
import { ErrorMessage } from "@/app/_components/Status";
import { primaryButton, subButton, textInput } from "@/app/_components/styles";
import {
  userIcons,
  userLimits,
  type User,
  type UserInput,
} from "@/app/_types/User";
import { toMessage } from "@/app/_utils/apiClient";
import DescribeBox from "@/app/_components/DescribeBox";
import IconFields from "@/app/_components/IconFields";
import RelationFields from "@/app/_components/RelationFields";
import { useApi } from "@/app/_utils/useApi";
import { validateUser } from "@/lib/validators";

type Props = {
  initial: UserInput;
  submitLabel: string;
  backHref: string;
  userId?: string; // 編集のときだけ、本人のID
  onSubmit: (input: UserInput) => Promise<void>;
};

// ユーザーの追加と編集の両方で使うフォーム
const UserForm: React.FC<Props> = (props) => {
  const { initial, submitLabel, backHref, userId, onSubmit } = props;
  const { data: users } = useApi<User[]>("/api/users");
  const [input, setInput] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const change = (patch: Partial<UserInput>) => {
    setInput((prev) => ({ ...prev, ...patch }));
    setError(null);
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    const message = validateUser(input);
    setError(message);
    if (message) return;
    setIsSaving(true);
    try {
      await onSubmit(input);
    } catch (err) {
      setError(toMessage(err));
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="flex items-center gap-4">
        <Avatar
          icon={input.icon}
          color={input.color}
          image={input.image}
          size="lg"
        />
        <div className="min-w-0 flex-1">
          <label htmlFor="user-name" className="mb-1 block font-bold">
            名前
          </label>
          <input
            id="user-name"
            type="text"
            value={input.name}
            maxLength={userLimits.name}
            onChange={(e) => change({ name: e.target.value })}
            className={textInput}
          />
        </div>
      </div>

      <IconFields
        icons={userIcons}
        value={input}
        onChange={change}
        onError={setError}
      />

      <DescribeBox
        name={input.name}
        current={{ style: input.style, topic: input.topic }}
        onFill={(made) =>
          // 名前は、まだ空のときだけ入れる
          change({ ...made, name: input.name.trim() || made.name })
        }
        onUndo={(before) => change(before)}
      />

      <div>
        <label htmlFor="user-style" className="mb-1 block font-bold">
          性格と口調
        </label>
        <textarea
          id="user-style"
          rows={5}
          value={input.style}
          maxLength={userLimits.style}
          placeholder="例: のんびり屋。タメ口で、だじゃれをよく言う"
          onChange={(e) => change({ style: e.target.value })}
          className={cn(textInput, "field-sizing-content min-h-32")}
        />
        <p className="text-sm text-mute">
          {input.style.length} / {userLimits.style}文字
        </p>
      </div>

      <div>
        <label htmlFor="user-topic" className="mb-1 block font-bold">
          好きなもの（なくてもOK）
        </label>
        <input
          id="user-topic"
          type="text"
          value={input.topic}
          maxLength={userLimits.topic}
          placeholder="例: 星座、ゲーム、甘いもの"
          onChange={(e) => change({ topic: e.target.value })}
          className={textInput}
        />
      </div>

      <div>
        <label htmlFor="user-bio" className="mb-1 block font-bold">
          自己紹介（空なら本人が書く）
        </label>
        <textarea
          id="user-bio"
          rows={2}
          value={input.bio}
          maxLength={userLimits.bio}
          placeholder="プロフィールに出る文です"
          onChange={(e) => change({ bio: e.target.value })}
          className={cn(textInput, "field-sizing-content")}
        />
      </div>

      <p className="text-sm text-mute">
        何を投稿するかは、本人が自由に決めます。
      </p>

      <details
        open={initial.relations.length > 0}
        className="rounded-2xl border border-line px-4 py-3"
      >
        <summary className="cursor-pointer font-bold">
          詳細設定：ほかのユーザーとの関係
        </summary>
        <RelationFields
          users={users?.filter((u) => u.id !== userId) ?? []}
          relations={input.relations}
          onChange={(relations) => change({ relations })}
        />
      </details>

      <ErrorMessage message={error} />
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {isSaving ? "保存中..." : submitLabel}
        </button>
        <Link href={backHref} className={subButton}>
          戻る
        </Link>
      </div>
    </form>
  );
};

export default UserForm;
