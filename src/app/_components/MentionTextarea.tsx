"use client";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "cn";
import Avatar from "@/app/_components/Avatar";
import { textInput } from "@/app/_components/styles";
import type { CategoryWithCount } from "@/app/_types/Category";
import type { User } from "@/app/_types/User";
import { useApi } from "@/app/_utils/useApi";

type Props = Omit<React.ComponentProps<"textarea">, "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>; // 外からカーソルの位置を知りたいとき用
  withHashtags?: boolean; // 「#」の候補も出すか
};

type Candidate = { id: string; name: string; user?: User };

// 「@」でユーザー、「#」でハッシュタグの候補が出る入力欄
const MentionTextarea: React.FC<Props> = (props) => {
  const {
    value,
    onValueChange,
    inputRef,
    withHashtags,
    className,
    onKeyDown,
    ...rest
  } = props;
  const { data: users } = useApi<User[]>("/api/users");
  const { data: categories } = useApi<CategoryWithCount[]>("/api/categories");
  const listId = useId();
  const ownRef = useRef<HTMLTextAreaElement>(null);
  const ref = inputRef ?? ownRef;
  // 打っている途中の「@...」や「#...」。start は記号の位置。null なら候補を出さない
  const [typing, setTyping] = useState<{
    mark: "@" | "#";
    start: number;
    word: string;
  } | null>(null);
  const [active, setActive] = useState(0); // 選んでいる候補の番号

  const all: Candidate[] =
    typing?.mark === "#"
      ? [...(categories ?? [])].sort((a, b) => b.postCount - a.postCount)
      : (users ?? []).map((user) => ({ id: user.id, name: user.name, user }));
  const candidates = typing
    ? all.filter(
        ({ name }) =>
          name.toLowerCase().includes(typing.word.toLowerCase()) &&
          // # を最後まで打ち終えたら、候補はもう要らない
          !(typing.mark === "#" && name === typing.word),
      )
    : [];
  const isOpen = candidates.length > 0;

  // カーソルのすぐ前が「@...」か「#...」になっているかを調べる
  const check = (text: string, caret: number) => {
    const found = /(?:^|[^A-Za-z0-9._&/])([@＠#＃])([^\s@＠#＃]*)$/.exec(
      text.slice(0, caret),
    );
    const mark = found && "@＠".includes(found[1]) ? "@" : "#";
    setTyping(
      found && (mark === "@" || withHashtags)
        ? { mark, start: caret - found[2].length - 1, word: found[2] }
        : null,
    );
    setActive(0);
  };

  const choose = ({ name }: Candidate) => {
    if (!typing) return;
    const inserted = `${typing.mark}${name} `;
    const end = typing.start + 1 + typing.word.length;
    const caret = typing.start + inserted.length;
    // 文字をすぐに画面へ反映し、名前のうしろにカーソルを置く
    // (あとから置くと、続けて打った文字の順番が入れ替わる)
    flushSync(() => {
      onValueChange(value.slice(0, typing.start) + inserted + value.slice(end));
      setTyping(null);
    });
    ref.current?.focus();
    ref.current?.setSelectionRange(caret, caret);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isOpen && !e.nativeEvent.isComposing) {
      const count = candidates.length;
      const actions: Record<string, () => void> = {
        ArrowDown: () => setActive((active + 1) % count),
        ArrowUp: () => setActive((active - 1 + count) % count),
        Enter: () => choose(candidates[active]),
        Tab: () => choose(candidates[active]),
        Escape: () => setTyping(null),
      };
      const action = actions[e.key];
      if (action) {
        e.preventDefault();
        action();
        return;
      }
    }
    onKeyDown?.(e);
  };

  return (
    <div className="relative">
      <textarea
        {...rest}
        ref={ref}
        value={value}
        onChange={(e) => {
          onValueChange(e.target.value);
          check(e.target.value, e.target.selectionStart);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => setTyping(null)}
        aria-autocomplete="list"
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={isOpen ? `${listId}-${active}` : undefined}
        className={cn(textInput, className)}
      />
      {isOpen && (
        <ul
          id={listId}
          role="listbox"
          aria-label={typing?.mark === "#" ? "ハッシュタグ" : "呼びかける相手"}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-60 overflow-y-auto rounded-xl border border-line bg-panel p-1 shadow-lg"
        >
          {candidates.map((item, i) => (
            <li
              key={item.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              ref={(el) => {
                if (i === active) el?.scrollIntoView({ block: "nearest" });
              }}
              // 入力欄からカーソルが外れて、候補が先に閉じるのを防ぐ
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(item)}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-line",
                i === active && "bg-line",
              )}
            >
              {item.user && (
                <Avatar
                  icon={item.user.icon}
                  color={item.user.color}
                  image={item.user.image}
                />
              )}
              <span className="truncate font-bold">
                {!item.user && "#"}
                {item.name}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MentionTextarea;
