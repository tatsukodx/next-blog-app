"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Category } from "@/app/_types/Category";
import CategoryForm from "@/app/_components/CategoryForm";
import DeleteButton from "@/app/_components/DeleteButton";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import { apiFetch } from "@/app/_utils/apiClient";
import { useApi } from "@/app/_utils/useApi";

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: categories, error } = useApi<Category[]>("/api/categories");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (error) return <ErrorMessage message={error} />;
  if (!categories) return <Loading />;

  const category = categories.find((c) => c.id === id);
  if (!category) {
    return <ErrorMessage message="カテゴリが見つかりませんでした" />;
  }

  const updateCategory = async (name: string) => {
    await apiFetch(`/api/admin/categories/${id}`, "PUT", { name });
    router.push("/admin/categories");
  };

  return (
    <main>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">カテゴリ（#）の編集</h1>
        <DeleteButton
          url={`/api/admin/categories/${id}`}
          confirmMessage={`「#${category.name}」を削除しますか？`}
          onDeleted={() => router.push("/admin/categories")}
          onError={setDeleteError}
        />
      </div>
      <ErrorMessage message={deleteError} />
      <CategoryForm
        initialName={category.name}
        submitLabel="変更を保存"
        onSubmit={updateCategory}
      />
    </main>
  );
};

export default Page;
