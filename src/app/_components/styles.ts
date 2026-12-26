// ボタンや入力欄の見た目を1か所にまとめる
const button =
  "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-bold transition active:scale-95 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed disabled:opacity-50";

export const primaryButton = `${button} bg-accent text-ink hover:brightness-110`;
export const subButton = `${button} border border-line bg-panel text-fog hover:bg-line`;
export const dangerButton = `${button} border border-red-400/40 bg-panel text-red-300 hover:bg-red-400/10`;
export const textInput =
  "w-full rounded-md border border-line bg-panel px-3 py-2 disabled:opacity-60";
