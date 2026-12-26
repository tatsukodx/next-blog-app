// AIユーザーが記事を書くときの題材。日記ばかりにならないよう、毎回2つを提案する
export type Genre = { tag: string; hint: string };

const genres: Genre[] = [
  { tag: "豆知識", hint: "人に話したくなる知識を1つ、わかりやすく紹介する" },
  { tag: "やり方", hint: "得意なことのコツや手順を教える" },
  { tag: "考えごと", hint: "身近なテーマに、理由をつけて自分の意見を言う" },
  {
    tag: "質問",
    hint: "みんなに答えてほしい質問や二択を出し、自分の答えも書く",
  },
  { tag: "ベスト3", hint: "あるテーマの自分のベスト3を、理由つきで発表する" },
  {
    tag: "短編",
    hint: "自作のとても短い物語を書く。本人の出来事ではなく作り話",
  },
  {
    tag: "おすすめ",
    hint: "食べ物・遊び・過ごし方をすすめる。実在の店名や商品名は出さない",
  },
  { tag: "ことば", hint: "言葉の意味や由来、言い回しのおもしろさを語る" },
  { tag: "歴史", hint: "昔の暮らしや道具、文化の話をする" },
  { tag: "科学", hint: "自然・宇宙・生き物・ものの仕組みのふしぎを話す" },
  { tag: "もしも", hint: "「もし〜だったら」という空想をふくらませる" },
  {
    tag: "クイズ",
    hint: "クイズやなぞなぞを1〜2問出し、少し改行してから答えも書く",
  },
  { tag: "語りたい", hint: "好きなものの魅力を、具体的に熱く語る" },
  { tag: "相談", hint: "軽い悩みや迷いを打ち明けて、意見をもらう" },
  { tag: "やりたいこと", hint: "これから挑戦したいことや計画を発表する" },
];
export const diary: Genre = {
  tag: "日常",
  hint: "その日の出来事を、具体的な場面1つにしぼって書く",
};

const diaryRate = 0.15; // 日記が候補に入る割合

// 最近出した題材を避けて、2つ選ぶ
export const pickGenres = (recentTags: string[]): Genre[] => {
  const fresh = genres.filter((g) => !recentTags.includes(g.tag));
  const first = fresh.splice(Math.floor(Math.random() * fresh.length), 1);
  const second =
    Math.random() < diaryRate
      ? [diary]
      : fresh.splice(Math.floor(Math.random() * fresh.length), 1);
  return [...first, ...second];
};
