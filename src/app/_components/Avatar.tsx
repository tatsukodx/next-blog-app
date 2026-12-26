import Image from "next/image";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBolt,
  faBookOpen,
  faCat,
  faDog,
  faFlask,
  faGamepad,
  faGhost,
  faHammer,
  faMoon,
  faMugHot,
  faMusic,
  faPalette,
  faPenNib,
  faSeedling,
  faStar,
  faUser,
  faUtensils,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import type { Author, UserColor, UserIcon } from "@/app/_types/User";

const icons: Record<UserIcon | "unknown", IconDefinition> = {
  seedling: faSeedling,
  hammer: faHammer,
  cat: faCat,
  pen: faPenNib,
  moon: faMoon,
  flask: faFlask,
  bolt: faBolt,
  mug: faMugHot,
  dog: faDog,
  music: faMusic,
  palette: faPalette,
  gamepad: faGamepad,
  book: faBookOpen,
  utensils: faUtensils,
  star: faStar,
  ghost: faGhost,
  unknown: faUser,
};

export const colorClass: Record<UserColor, string> = {
  emerald: "bg-emerald-400",
  orange: "bg-orange-400",
  amber: "bg-amber-300",
  slate: "bg-slate-400",
  sky: "bg-sky-400",
  indigo: "bg-indigo-400",
  pink: "bg-pink-400",
  stone: "bg-stone-300",
};

type Props = {
  icon: Author["icon"];
  color: UserColor;
  image?: string | null;
  size?: "md" | "lg";
};

// ユーザーの丸いアイコン。選んだ画像があればそれを、無ければ絵文字風のアイコンを出す
const Avatar: React.FC<Props> = ({ icon, color, image, size = "md" }) => {
  const sizeClass = size === "lg" ? "size-20 text-3xl" : "size-10";
  if (icon === "owner" || image) {
    return (
      <Image
        src={image || "/images/avatar.png"}
        unoptimized={!!image}
        alt=""
        width={80}
        height={80}
        className={cn("shrink-0 rounded-full object-cover", sizeClass)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full text-ink",
        colorClass[color],
        sizeClass,
      )}
    >
      <FontAwesomeIcon icon={icons[icon]} />
    </span>
  );
};

export default Avatar;
