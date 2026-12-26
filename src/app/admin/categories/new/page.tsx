"use client";
import { useRouter } from "next/navigation";
import CategoryForm from "@/app/_components/CategoryForm";
import { apiFetch } from "@/app/_utils/apiClient";

const Page: React.FC = () => {
  const router = useRouter();

  const createCategory = async (name: string) => {
    await apiFetch("/api/admin/categories", "POST", { name });
    router.push("/admin/categories");
  };

  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">カテゴリ（#）の新規作成</h1>
      <CategoryForm
        initialName=""
        submitLabel="カテゴリを作成"
        onSubmit={createCategory}
      />
    </main>
  );
};

export default Page;
