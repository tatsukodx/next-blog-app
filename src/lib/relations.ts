import { userLimits, type Relation, type User } from "@/app/_types/User";

// 相手から見ると逆になる言葉
const opposites: Record<string, string> = {
  先輩: "後輩",
  後輩: "先輩",
  先生: "生徒",
  生徒: "先生",
  師匠: "弟子",
  弟子: "師匠",
  上司: "部下",
  部下: "上司",
};
const oppositePattern = new RegExp(Object.keys(opposites).join("|"), "g");

// 「同じ部の先輩。敬語で話す」→ 相手側では「同じ部の後輩」
// 2文目からは本人の態度なので、相手には写さない
export const mirrorLabel = (label: string): string =>
  label
    .split(/[。\n]/)[0]
    .trim()
    .replace(oppositePattern, (word) => opposites[word]);

// 片方だけに書かれた関係を、相手側にも自動で付ける (auto: true)
// 「片方だけ」の関係 (mutual: false) は付けない
// 相手が自分で書いた関係があれば、そちらを優先して書きかえない
export const syncRelations = (users: User[]): User[] =>
  users.map((user) => {
    const own = user.relations.filter((r) => !r.auto);
    const mirrored: Relation[] = users.flatMap((other) => {
      if (other.id === user.id || own.some((r) => r.userId === other.id)) {
        return [];
      }
      const source = other.relations.find(
        (r) => r.userId === user.id && !r.auto && r.mutual !== false,
      );
      const label = source ? mirrorLabel(source.label) : "";
      return label ? [{ userId: other.id, label, auto: true }] : [];
    });
    return {
      ...user,
      relations: [...own, ...mirrored].slice(0, userLimits.relations),
    };
  });
