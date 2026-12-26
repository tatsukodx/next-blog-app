"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFish } from "@fortawesome/free-solid-svg-icons";

const links = [
  { href: "/users", label: "ユーザー" },
  { href: "/dm", label: "DM" },
  { href: "/about", label: "プロフィール" },
  { href: "/admin", label: "管理" },
];

const Header: React.FC = () => {
  const pathname = usePathname();
  return (
    <header className="bg-ink py-2.5">
      <div
        className={cn(
          "mx-4 max-w-2xl md:mx-auto",
          "flex items-center justify-between gap-2",
          "font-bold whitespace-nowrap text-white",
        )}
      >
        <Link
          href="/"
          aria-label="BlogaI (ブローガル) トップへ"
          className="group text-2xl tracking-tight"
        >
          <FontAwesomeIcon
            icon={faFish}
            className="mr-2 text-xl text-fog transition group-hover:translate-x-1"
          />
          {/* 最後は小文字のエルではなく大文字のアイ。「Blog + aI」とも読める */}
          Blog<span className="text-pink-400">a</span>
          <span className="text-accent">I</span>
        </Link>
        <nav className="flex gap-x-3 text-sm sm:gap-x-5 sm:text-base">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "underline-offset-8 hover:underline",
                pathname.startsWith(href) &&
                  "underline decoration-accent decoration-2",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Header;
