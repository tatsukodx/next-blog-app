"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import type { Category } from "@/app/_types/Category";
import CoverImage from "@/app/_components/CoverImage";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { primaryButton, subButton, textInput } from "@/app/_components/styles";
import { apiFetch, toMessage } from "@/app/_utils/apiClient";
import { useApi } from "@/app/_utils/useApi";
import {
  validateCategoryName,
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
  const {
    data: categories,
    setData: setCategories,
    error: categoriesError,
  } = useApi<Category[]>("/api/categories");
  const [newTag, setNewTag] = useState("");
  const [tagError, setTagError] = useState<string | null>(null);
  const [isAddingTag, setIsAddingTag] = useState(false);

  const change = (patch: Partial<PostInput>) => {
    const next = { ...input, ...patch };
    setInput(next);
    // すでにエラーが出ている項目は、直した瞬間に消えるようにする
    if (Object.keys(errors).length > 0) setErrors(validatePost(next));
  };

  const toggleCategory = (id: string) =>
    change({
      categoryIds: input.categoryIds.includes(id)
        ? input.categoryIds.filter((c) => c !== id)
        : [...input.categoryIds, id],
    });

  // 新しいタグを作って、そのまま選んだ状態にする
  const addTag = async () => {
    const name = newTag.trim();
    const existing = categories?.find((c) => c.name === name);
    if (existing) {
      if (!input.categoryIds.includes(existing.id)) toggleCategory(existing.id);
      setNewTag("");
      setTagError(null);
      return;
    }
    const message = validateCategoryName(name);
    setTagError(message);
    if (message) return;

    setIsAddingTag(true);
    try {
      const { id } = await apiFetch<Category>("/api/admin/categories", "POST", {
        name,
      });
      setCategories((prev) => [...(prev ?? []), { id, name }]);
      setInput((prev) => ({
        ...prev,
        categoryIds: [...prev.categoryIds, id],
      }));
      setNewTag("");
    } catch (e) {
      setTagError(toMessage(e));
    } finally {
      setIsAddingTag(false);
    }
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
        <textarea
          id="content"
          rows={8}
          value={input.content}
          onChange={(e) => change({ content: e.target.value })}
          aria-invalid={!!errors.content}
          aria-describedby="content-help content-error"
          className={cn(textInput, errors.content && "border-red-500")}
        />
        <p id="content-help" className="text-sm text-mute">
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

      <fieldset>
        <legend className="mb-1 font-bold">タグ（カテゴリ）</legend>
        <ErrorMessage message={categoriesError} />
        {!categories && !categoriesError && <Loading />}
        {categories?.length === 0 && (
          <p className="text-sm text-mute">
            タグがまだありません。下で作れます。
          </p>
        )}
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {categories?.map((c) => (
            <label
              key={c.id}
              className="flex cursor-pointer items-center gap-1.5"
            >
              <input
                type="checkbox"
                checked={input.categoryIds.includes(c.id)}
                onChange={() => toggleCategory(c.id)}
                className="size-4 accent-accent"
              />
              {c.name}
            </label>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            aria-label="新しいタグの名前"
            aria-describedby="tag-error"
            placeholder="新しいタグ"
            value={newTag}
            onChange={(e) => {
              setNewTag(e.target.value);
              setTagError(null);
            }}
            onKeyDown={(e) => {
              // Enter で記事が送信されないようにし、タグの追加だけを行う
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (newTag.trim() && !isAddingTag) addTag();
              }
            }}
            className={cn(textInput, "max-w-56")}
          />
          <button
            type="button"
            disabled={!newTag.trim() || isAddingTag || !categories}
            onClick={addTag}
            className={subButton}
          >
            タグを追加
          </button>
        </div>
        <FieldError id="tag-error" message={tagError ?? undefined} />
      </fieldset>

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
