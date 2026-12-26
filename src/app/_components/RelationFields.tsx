"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import { subButton, textInput } from "@/app/_components/styles";
import { userLimits, type Relation, type User } from "@/app/_types/User";

type Props = {
  users: User[]; // 関係を結べる相手 (本人は除く)
  relations: Relation[];
  onChange: (relations: Relation[]) => void;
};

// 「だれと・どんな関係か」を並べて入力する欄
const RelationFields: React.FC<Props> = ({ users, relations, onChange }) => {
  const people = [
    ...users.map(({ id, name }) => ({ id, name })),
    { id: "owner", name: "管理人（自分）" },
  ];
  const free = people.filter((p) => !relations.some((r) => r.userId === p.id));

  const update = (index: number, patch: Partial<Relation>) =>
    // 自動で付いた関係も、書きかえたら自分の設定として扱う
    onChange(
      relations.map((r, i) =>
        i === index
          ? {
              ...r,
              ...(r.auto && { mutual: false }),
              ...patch,
              auto: undefined,
            }
          : r,
      ),
    );

  return (
    <div className="mt-3 space-y-3">
      <p className="text-sm text-mute">
        関係に合わせて、コメントの口調や態度が変わります。仲がよいほど、よく返信します。
      </p>
      {relations.map((relation, index) => (
        <div key={relation.userId} className="flex flex-wrap gap-2">
          <select
            aria-label="相手"
            value={relation.userId}
            onChange={(e) => update(index, { userId: e.target.value })}
            className={cn(textInput, "w-full sm:w-44")}
          >
            {people
              .filter((p) => p.id === relation.userId || free.includes(p))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
          <input
            type="text"
            aria-label="関係"
            placeholder="例: 学校の同じ部。少しライバル"
            value={relation.label}
            maxLength={userLimits.relation}
            onChange={(e) => update(index, { label: e.target.value })}
            className={cn(textInput, "min-w-0 flex-1")}
          />
          <button
            type="button"
            aria-label="この関係を消す"
            onClick={() => onChange(relations.filter((_, i) => i !== index))}
            className={subButton}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
          {relation.auto ? (
            <p className="w-full text-sm text-mute">
              相手の設定から自動で付きました。書きかえると、この人だけの見方になります。
            </p>
          ) : (
            relation.userId !== "owner" && (
              <label className="flex w-full cursor-pointer flex-wrap items-center gap-x-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={relation.mutual !== false}
                  onChange={(e) => update(index, { mutual: e.target.checked })}
                  className="size-4 accent-accent"
                />
                おたがいの関係にする
                <span className="text-mute">
                  {relation.mutual === false
                    ? "（この人だけがそう思っている）"
                    : "（相手にも付く。先輩と後輩は入れかわる）"}
                </span>
              </label>
            )
          )}
        </div>
      ))}
      <button
        type="button"
        disabled={!free.length || relations.length >= userLimits.relations}
        onClick={() =>
          onChange([...relations, { userId: free[0].id, label: "" }])
        }
        className={subButton}
      >
        関係を追加
      </button>
    </div>
  );
};

export default RelationFields;
