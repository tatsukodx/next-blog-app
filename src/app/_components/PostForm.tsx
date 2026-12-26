"use client";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import CoverImage from "@/app/_components/CoverImage";
import ImageButton from "@/app/_components/ImageButton";
import MentionTextarea from "@/app/_components/MentionTextarea";
import { ErrorMessage } from "@/app/_components/Status";
import { primaryButton, subButton, textInput } from "@/app/_components/styles";
import { toMessage } from "@/app/_utils/apiClient";
import { findImages, imageMark, isUploadedImage } from "@/lib/postImages";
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
  const [imageError, setImageError] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const change = (patch: Partial<PostInput>) => {
    // 画像を送っている間に打った文字を消さないよう、最新の内容に重ねる
    setInput((prev) => ({ ...prev, ...patch }));
    // すでにエラーが出ている項目は、直した瞬間に消えるようにする
    if (Object.keys(errors).length > 0) {
      setErrors(validatePost({ ...input, ...patch }));
    }
  };

  // 本文のカーソルの位置に画像を入れる
  const insertImages = (urls: string[]) => {
    const area = contentRef.current;
    if (!area) return;
    const { value, selectionStart: at, selectionEnd } = area;
    const before = value.slice(0, at);
    const inserted = `${before && !before.endsWith("\n") ? "\n" : ""}${urls.map((url) => imageMark(url)).join("\n")}\n`;
    flushSync(() =>
      change({ content: before + inserted + value.slice(selectionEnd) }),
    );
    area.focus();
    area.setSelectionRange(at + inserted.length, at + inserted.length);
  };

  const removeImage = (url: string) =>
    change({
      content: input.content
        .replace(new RegExp(`!\\[[^\\]\\n]*\\]\\(${url}\\)\\n?`, "g"), "")
        .trimEnd(),
    });

  const images = [...new Set(findImages(input.content))];
  const hasUploadedCover = isUploadedImage(input.coverImageURL);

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
          inputRef={contentRef}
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
        <div className="mt-2 flex flex-wrap items-start gap-3">
          <ImageButton
            label="本文に画像を入れる"
            multiple
            onUploaded={insertImages}
            onError={setImageError}
          />
          {images.map((url, i) => (
            <span key={url} className="relative">
              <Image
                src={url}
                alt={`本文の画像${i + 1}`}
                width={64}
                height={64}
                unoptimized
                className="size-16 rounded-lg object-cover"
              />
              <button
                type="button"
                aria-label={`本文の画像${i + 1}を外す`}
                onClick={() => removeImage(url)}
                className="absolute -top-2 -right-2 size-6 cursor-pointer rounded-full bg-white text-sm font-bold text-ink"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        {images.length > 0 && (
          <p className="mt-1 text-sm text-mute">
            本文の「![画像](...)」の行が画像になります。行ごと動かせば、位置を変えられます。
          </p>
        )}
        <FieldError id="image-error" message={imageError ?? undefined} />
      </div>

      <div>
        <p id="cover-label" className="mb-2 font-bold">
          カバー画像（なくてもOK）
        </p>
        <div className="mb-2 flex flex-wrap gap-2">
          <ImageButton
            label="画像を選ぶ"
            onUploaded={([url]) => change({ coverImageURL: url })}
            onError={setCoverError}
          />
          {input.coverImageURL && (
            <button
              type="button"
              onClick={() => change({ coverImageURL: "" })}
              className={subButton}
            >
              画像をやめる
            </button>
          )}
        </div>
        {!hasUploadedCover && (
          <input
            id="coverImageURL"
            aria-label="カバー画像のURL"
            placeholder="または、画像のURL（https://...）"
            type="url"
            value={input.coverImageURL}
            onChange={(e) => change({ coverImageURL: e.target.value })}
            aria-invalid={!!errors.coverImageURL}
            aria-describedby="cover-error"
            className={cn(textInput, errors.coverImageURL && "border-red-500")}
          />
        )}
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
        <FieldError
          id="cover-error"
          message={coverError ?? errors.coverImageURL}
        />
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
