"use client";
import { useParams, useRouter } from "next/navigation";
import { ErrorMessage, Loading } from "@/app/_components/Status";
import UserForm from "@/app/_components/UserForm";
import type { User, UserInput } from "@/app/_types/User";
import { apiFetch } from "@/app/_utils/apiClient";
import { useApi } from "@/app/_utils/useApi";

const Page: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: users, error } = useApi<User[]>("/api/users");

  if (error) return <ErrorMessage message={error} />;
  if (!users) return <Loading />;
  const user = users.find((u) => u.id === id);
  if (!user) return <ErrorMessage message="ユーザーが見つかりませんでした" />;

  const updateUser = async (input: UserInput) => {
    await apiFetch(`/api/users/${id}`, "PUT", input);
    router.push(`/users/${id}`);
  };
  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">ユーザーの編集</h1>
      <UserForm
        userId={id}
        initial={user}
        submitLabel="変更を保存"
        backHref={`/users/${id}`}
        onSubmit={updateUser}
      />
    </main>
  );
};

export default Page;
