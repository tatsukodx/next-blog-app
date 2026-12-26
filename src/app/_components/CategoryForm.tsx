"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ErrorMessage } from "@/app/_components/Status";
import { primaryButton, subButton, textInput } from "@/app/_components/styles";
import { toMessage } from "@/app/_utils/apiClient";
import { validateCategoryName } from "@/lib/validators";

type Props = {
  initialName: string;
  submitLabel: string;
  onSubmit: (name: string) => Promise<void>;
};

// 新規作成と編集の両方で使う、カテゴリの入力フォーム
const CategoryForm: React.FC<Props> = ({
  initialName,
  submitLabel,
  onSubmit,
}) => {
  const [name, setName] = useState(initialName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    const message = validateCategoryName(name);
    setNameError(message);
    if (message) return;

    setIsSaving(true);
    setSaveError(null);
    try {
      await onSubmit(name.trim());
    } catch (error) {
      setSaveError(toMessage(error));
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-1 block font-bold">
          ハッシュタグの名前（# は不要）
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(validateCategoryName(e.target.value));
          }}
          aria-invalid={!!nameError}
          aria-describedby="name-error"
          className={cn(textInput, nameError && "border-red-500")}
        />
        {nameError && (
          <p id="name-error" className="mt-1 text-sm text-red-300">
            {nameError}
          </p>
        )}
      </div>
      <ErrorMessage message={saveError} />
      <div className="flex gap-2">
        <button type="submit" disabled={isSaving} className={primaryButton}>
          {isSaving ? "保存中..." : submitLabel}
        </button>
        <Link href="/admin/categories" className={subButton}>
          一覧に戻る
        </Link>
      </div>
    </form>
  );
};

export default CategoryForm;
