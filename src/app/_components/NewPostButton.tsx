"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenNib } from "@fortawesome/free-solid-svg-icons";

// 右下にいつも出ている投稿ボタン。入力画面と管理画面では隠す
const NewPostButton: React.FC = () => {
  const pathname = usePathname();
  const isHidden =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dm") ||
    pathname === "/users/new" ||
    pathname.endsWith("/edit");
  if (isHidden) return null;

  return (
    <Link
      href="/admin/posts/new"
      className="group fixed right-4 bottom-4 z-20 flex items-center gap-2 rounded-full bg-accent px-5 py-3.5 font-bold text-ink shadow-lg shadow-black/40 transition hover:-translate-y-1 hover:brightness-110 active:scale-95 sm:right-8 sm:bottom-8"
    >
      <FontAwesomeIcon
        icon={faPenNib}
        className="transition group-hover:-rotate-12"
      />
      投稿する
    </Link>
  );
};

export default NewPostButton;
