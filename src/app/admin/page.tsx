import Link from "next/link";

const links = [
  { href: "/admin/posts", label: "投稿記事の管理", note: "一覧・編集・削除" },
  { href: "/admin/posts/new", label: "投稿記事の新規作成", note: "記事を書く" },
  {
    href: "/admin/categories",
    label: "カテゴリ（#）の管理",
    note: "一覧・名前の変更・削除",
  },
  {
    href: "/admin/categories/new",
    label: "カテゴリ（#）の新規作成",
    note: "ハッシュタグを増やす",
  },
];

const Page: React.FC = () => (
  <main>
    <h1 className="mb-4 text-2xl font-bold">管理画面</h1>
    <ul className="divide-y divide-line border-y border-line">
      {links.map(({ href, label, note }) => (
        <li key={href}>
          <Link href={href} className="block px-2 py-3 hover:bg-line">
            <span className="font-bold text-accent">{label}</span>
            <span className="ml-3 text-sm text-mute">{note}</span>
          </Link>
        </li>
      ))}
    </ul>
  </main>
);

export default Page;
