import { cn } from "cn";

type Props = { name: string };

const colors = [
  "border-pink-400/50 text-pink-300",
  "border-sky-400/50 text-sky-300",
  "border-emerald-400/50 text-emerald-300",
  "border-orange-400/50 text-orange-300",
  "border-indigo-400/50 text-indigo-300",
  "border-amber-300/50 text-amber-200",
];

// 同じ名前なら、いつも同じ色になるように選ぶ
const colorOf = (name: string) =>
  colors[
    [...name].reduce((sum, c) => sum + c.codePointAt(0)!, 0) % colors.length
  ];

const CategoryBadge: React.FC<Props> = ({ name }) => (
  <span
    className={cn(
      "rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap",
      colorOf(name),
    )}
  >
    {name}
  </span>
);

export default CategoryBadge;
