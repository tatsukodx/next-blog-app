"use client";
import { useState } from "react";
import Link from "next/link";
import type { CategoryWithCount } from "@/app/_types/Category";
import DeleteButton from "@/app/_components/DeleteButton";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { primaryButton, subButton } from "@/app/_components/styles";
import { useApi } from "@/app/_utils/useApi";

const Page: React.FC = () => {
  const {
    data: categories,
    setData: setCategories,
    error,
  } = useApi<CategoryWithCount[]>("/api/categories");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  return (
    <main>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">カテゴリ（#）の管理</h1>
        <Link href="/admin/categories/new" className={primaryButton}>
          新規作成
        </Link>
      </div>

      <ErrorMessage message={error ?? deleteError} />
      {!categories && !error && <Loading />}
      {categories?.length === 0 && (
        <p className="text-mute">カテゴリはまだありません。</p>
      )}

      <ul className="divide-y divide-line">
        {categories?.map((category) => (
          <li
            key={category.id}
            className="flex items-center justify-between gap-3 py-3"
          >
            <div className="min-w-0">
              <span className="font-bold break-words">#{category.name}</span>
              <span className="ml-3 text-sm whitespace-nowrap text-mute">
                記事 {category.postCount}件
              </span>
            </div>
            <div className="flex shrink-0 gap-2">
              <Link
                href={`/admin/categories/${category.id}`}
                className={subButton}
              >
                編集
              </Link>
              <DeleteButton
                url={`/api/admin/categories/${category.id}`}
                confirmMessage={`「#${category.name}」を削除しますか？\n${category.postCount}件の記事から、このハッシュタグが外れます。`}
                onDeleted={() => {
                  setDeleteError(null);
                  setCategories((prev) =>
                    prev ? prev.filter((c) => c.id !== category.id) : prev,
                  );
                }}
                onError={setDeleteError}
              />
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Page;
