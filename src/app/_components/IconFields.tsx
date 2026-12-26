"use client";
import { cn } from "cn";
import Avatar, { colorClass } from "@/app/_components/Avatar";
import { subButton } from "@/app/_components/styles";
import { userColors, type UserColor, type UserIcon } from "@/app/_types/User";
import { resizeToSquare } from "@/app/_utils/resizeToSquare";

const iconLabels: Record<UserIcon | "owner", string> = {
  owner: "最初の画像",
  seedling: "芽",
  hammer: "金づち",
  cat: "猫",
  pen: "ペン",
  moon: "月",
  flask: "フラスコ",
  bolt: "いなずま",
  mug: "マグカップ",
  dog: "犬",
  music: "音楽",
  palette: "パレット",
  gamepad: "ゲーム",
  book: "本",
  utensils: "食事",
  star: "星",
  ghost: "おばけ",
};
const colorLabels: Record<UserColor, string> = {
  emerald: "緑",
  orange: "オレンジ",
  amber: "黄",
  slate: "灰",
  sky: "水色",
  indigo: "藍",
  pink: "ピンク",
  stone: "ベージュ",
};

type Look<Icon> = { icon: Icon; color: UserColor; image: string | null };

type Props<Icon> = {
  icons: readonly Icon[]; // 選べるアイコン
  value: Look<Icon>;
  onChange: (patch: Partial<Look<Icon>>) => void;
  onError: (message: string) => void;
};

// アイコンと色を選ぶ欄。AIユーザーと自分のプロフィールで共通
const IconFields = <Icon extends UserIcon | "owner">(props: Props<Icon>) => {
  const { icons, value, onChange, onError } = props;

  const chooseImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // 同じ画像をもう一度選べるようにする
    if (!file) return;
    try {
      onChange({ image: await resizeToSquare(file) });
    } catch {
      onError("この画像は読み込めませんでした。別の画像を選んでください。");
    }
  };

  return (
    <>
      <fieldset>
        <legend className="mb-2 font-bold">アイコン</legend>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <label
            className={cn(
              subButton,
              "focus-within:outline-2 focus-within:outline-accent",
            )}
          >
            画像を選ぶ
            <input
              type="file"
              accept="image/*"
              onChange={chooseImage}
              className="sr-only"
            />
          </label>
          {value.image && (
            <button
              type="button"
              onClick={() => onChange({ image: null })}
              className={subButton}
            >
              画像をやめる
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {icons.map((icon) => (
            <button
              key={icon}
              type="button"
              aria-label={iconLabels[icon]}
              aria-pressed={!value.image && value.icon === icon}
              onClick={() => onChange({ icon, image: null })}
              className={cn(
                "cursor-pointer rounded-full ring-offset-2 ring-offset-ink",
                !value.image && value.icon === icon
                  ? "ring-2 ring-accent"
                  : "opacity-60 hover:opacity-100",
              )}
            >
              <Avatar icon={icon} color={value.color} />
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-bold">色</legend>
        <div className="flex flex-wrap gap-3">
          {(Object.keys(userColors) as UserColor[]).map((color) => (
            <button
              key={color}
              type="button"
              aria-label={colorLabels[color]}
              aria-pressed={value.color === color}
              onClick={() => onChange({ color })}
              className={cn(
                "size-8 cursor-pointer rounded-full ring-offset-2 ring-offset-ink",
                colorClass[color],
                value.color === color && "ring-2 ring-accent",
              )}
            />
          ))}
        </div>
      </fieldset>
    </>
  );
};

export default IconFields;
