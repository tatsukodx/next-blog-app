"use client";
import { useRouter } from "next/navigation";
import UserForm from "@/app/_components/UserForm";
import type { User, UserInput } from "@/app/_types/User";
import { apiFetch } from "@/app/_utils/apiClient";

const emptyUser: UserInput = {
  name: "",
  style: "",
  topic: "",
  relations: [],
  bio: "",
  icon: "star",
  color: "indigo",
  image: null,
};

const Page: React.FC = () => {
  const router = useRouter();
  const createUser = async (input: UserInput) => {
    const user = await apiFetch<User>("/api/users", "POST", input);
    router.push(`/users/${user.id}`);
  };
  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">ユーザーを増やす</h1>
      <UserForm
        initial={emptyUser}
        submitLabel="ユーザーを追加"
        backHref="/users"
        onSubmit={createUser}
      />
    </main>
  );
};

export default Page;
