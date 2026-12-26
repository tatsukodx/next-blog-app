"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import CoverImage from "@/app/_components/CoverImage";
import MentionTextarea from "@/app/_components/MentionTextarea";
import { ErrorMessage } from "@/app/_components/Status";
import { primaryButton, subButton, textInput } from "@/app/_components/styles";
import { toMessage } from "@/app/_utils/apiClient";
import {
  validatePost,
  type PostErrors,
  type PostInput,
} from "@/lib/validators";

type Props = {
  initial: PostInput;
  submitLabel: string;
  onSubmit: (input: PostInput) => Promise<void>;
};

// 画像を探さなくても投稿できるように用意した、おまかせの画像
const sampleCovers = [
  { color: "red", label: "赤", className: "bg-red-600" },
  { color: "green", label: "緑", className: "bg-green-600" },
  { color: "purple", label: "紫", className: "bg-purple-600" },
];

const FieldError: React.FC<{ id: string; message?: string }> = ({
  id,
  message,
}) =>
  message ? (
    <p id={id} className="mt-1 text-sm text-red-300">
      {message}
    </p>
  ) : null;

// 新規作成と編集の両方で使う、投稿記事の入力フォーム
const PostForm: React.FC<Props> = ({ initial, submitLabel, onSubmit }) => {
  const [input, setInput] = useState(initial);
  const [errors, setErrors] = useState<PostErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const change = (patch: Partial<PostInput>) => {
    const next = { ...input, ...patch };
    setInput(next);
    // すでにエラーが出ている項目は、直した瞬間に消えるようにする
    if (Object.keys(errors).length > 0) setErrors(validatePost(next));
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault(); // ページの再読み込みを止める
    const found = validatePost(input);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    setSaveError(null);
    try {
      await onSubmit(input);
    } catch (error) {
      setSaveError(toMessage(error));
      setIsSaving(false);
    }
  };

  const canPreview =
    input.coverImageURL.trim() !== "" && !validatePost(input).coverImageURL;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="title" className="mb-1 block font-bold">
          タイトル
        </label>
        <input
          id="title"
          type="text"
          value={input.title}
          onChange={(e) => change({ title: e.target.value })}
          aria-invalid={!!errors.title}
          aria-describedby="title-error"
          className={cn(textInput, errors.title && "border-red-500")}
        />
        <FieldError id="title-error" message={errors.title} />
      </div>

      <div>
        <label htmlFor="content" className="mb-1 block font-bold">
          本文
        </label>
        <MentionTextarea
          withHashtags
          id="content"
          rows={8}
          value={input.content}
          onValueChange={(content) => change({ content })}
          aria-invalid={!!errors.content}
          aria-describedby="content-help content-error"
          className={cn(errors.content && "border-red-500")}
        />
        <p id="content-help" className="text-sm text-mute">
          「#」でハッシュタグ、「@」でユーザーへの呼びかけになります。
          <br />
          {"<b> <i> <u> <br> のタグが使えます。"}
          {input.content.trim().length} / 5000文字
        </p>
        <FieldError id="content-error" message={errors.content} />
      </div>

      <div>
        <label htmlFor="coverImageURL" className="mb-1 block font-bold">
          カバー画像のURL（なくてもOK）
        </label>
        <input
          id="coverImageURL"
          type="url"
          value={input.coverImageURL}
          onChange={(e) => change({ coverImageURL: e.target.value })}
          aria-invalid={!!errors.coverImageURL}
          aria-describedby="cover-error"
          className={cn(textInput, errors.coverImageURL && "border-red-500")}
        />
        <div className="mt-2 flex items-center gap-2 text-sm text-mute">
          <span className="mr-1">用意した画像</span>
          {sampleCovers.map(({ color, label, className }) => (
            <button
              key={color}
              type="button"
              aria-label={`${label}の画像を使う`}
              onClick={() =>
                change({
                  coverImageURL: `https://w1980.blob.core.windows.net/pg3/cover-img-${color}.jpg`,
                })
              }
              className={cn(
                "size-7 cursor-pointer rounded-full transition hover:scale-110",
                className,
              )}
            />
          ))}
        </div>
        {input.coverImageURL ? (
          <button
            type="button"
            onClick={() => change({ coverImageURL: "" })}
            className={cn(subButton, "mt-2")}
          >
            画像をやめて文字だけにする
          </button>
        ) : (
          <p className="mt-1 text-sm text-mute">
            空のままなら、文字だけの投稿になります。
          </p>
        )}
        <FieldError id="cover-error" message={errors.coverImageURL} />
        {canPreview && (
          <div className="mt-2 max-w-xs">
            <CoverImage
              url={input.coverImageURL}
              alt="カバー画像のプレビュー"
            />
          </div>
        )}
      </div>

      <ErrorMessage message={saveError} />
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {isSaving ? "保存中..." : submitLabel}
        </button>
        <Link href="/admin/posts" className={subButton}>
          一覧に戻る
        </Link>
      </div>
    </form>
  );
};

export default PostForm;
