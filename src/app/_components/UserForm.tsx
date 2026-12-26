"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import Avatar, { colorClass } from "@/app/_components/Avatar";
import { ErrorMessage } from "@/app/_components/Status";
import { primaryButton, subButton, textInput } from "@/app/_components/styles";
import {
  userColors,
  userIcons,
  userLimits,
  type User,
  type UserColor,
  type UserInput,
} from "@/app/_types/User";
import { toMessage } from "@/app/_utils/apiClient";
import DescribeBox from "@/app/_components/DescribeBox";
import RelationFields from "@/app/_components/RelationFields";
import { useApi } from "@/app/_utils/useApi";
import { resizeToSquare } from "@/app/_utils/resizeToSquare";
import { validateUser } from "@/lib/validators";

type Props = {
  initial: UserInput;
  submitLabel: string;
  backHref: string;
  userId?: string; // 編集のときだけ、本人のID
  onSubmit: (input: UserInput) => Promise<void>;
};

const iconLabels: Record<(typeof userIcons)[number], string> = {
  seedling: "芽",
  hammer: "金づち",
  cat: "猫",
  pen: "ペン",
  moon: "月",
  flask: "フラスコ",
  bolt: "いなずま",
  mug: "マグカップ",
  dog: "犬",
  music: "音楽",
  palette: "パレット",
  gamepad: "ゲーム",
  book: "本",
  utensils: "食事",
  star: "星",
  ghost: "おばけ",
};
const colorLabels: Record<UserColor, string> = {
  emerald: "緑",
  orange: "オレンジ",
  amber: "黄",
  slate: "灰",
  sky: "水色",
  indigo: "藍",
  pink: "ピンク",
  stone: "ベージュ",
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

  const chooseImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // 同じ画像をもう一度選べるようにする
    if (!file) return;
    try {
      change({ image: await resizeToSquare(file) });
    } catch {
      setError("この画像は読み込めませんでした。別の画像を選んでください。");
    }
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

      <fieldset>
        <legend className="mb-2 font-bold">アイコン</legend>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <label
            className={cn(
              subButton,
              "focus-within:outline-2 focus-within:outline-accent",
            )}
          >
            画像を選ぶ
            <input
              type="file"
              accept="image/*"
              onChange={chooseImage}
              className="sr-only"
            />
          </label>
          {input.image && (
            <button
              type="button"
              onClick={() => change({ image: null })}
              className={subButton}
            >
              画像をやめる
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {userIcons.map((icon) => (
            <button
              key={icon}
              type="button"
              aria-label={iconLabels[icon]}
              aria-pressed={!input.image && input.icon === icon}
              onClick={() => change({ icon, image: null })}
              className={cn(
                "cursor-pointer rounded-full ring-offset-2 ring-offset-ink",
                !input.image && input.icon === icon
                  ? "ring-2 ring-accent"
                  : "opacity-60 hover:opacity-100",
              )}
            >
              <Avatar icon={icon} color={input.color} />
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-bold">色</legend>
        <div className="flex flex-wrap gap-3">
          {(Object.keys(userColors) as UserColor[]).map((color) => (
            <button
              key={color}
              type="button"
              aria-label={colorLabels[color]}
              aria-pressed={input.color === color}
              onClick={() => change({ color })}
              className={cn(
                "size-8 cursor-pointer rounded-full ring-offset-2 ring-offset-ink",
                colorClass[color],
                input.color === color && "ring-2 ring-accent",
              )}
            />
          ))}
        </div>
      </fieldset>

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
