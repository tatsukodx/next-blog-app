"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGear } from "@fortawesome/free-solid-svg-icons";

// 1つの作業：ログを1行出すだけ
const syncTask = (name: string) => {
  console.log(`同期処理 ${name} が完了しました`);
};

// 指定ミリ秒の間、わざとメインスレッドを占領する重い作業
const heavySyncTask = (workload: number) => {
  const start = Date.now();
  while (Date.now() - start < workload) {
    // 何もせず空回りし続ける
  }
  console.log("同期処理 heavySyncTask が完了しました");
  return Math.floor(Math.random() * 10);
};

// ボタンを押したときの処理
const syncProcess = () => {
  console.log("関数 syncProcess を開始します");
  syncTask("処理1");
  heavySyncTask(2000);   // ← 追加（2秒）
  syncTask("処理2");
  syncTask("処理3");
  console.log("関数 syncProcess の最後に到達");
};
const Page: React.FC = () => {
  return (
    <main>
      <div className="mb-3 text-2xl font-bold">同期処理を理解するための実験1</div>

      <button
        type="button"
        onClick={syncProcess}
        className="rounded-md bg-indigo-500 px-3 py-1 font-bold text-white hover:bg-indigo-600"
      >
        同期処理の実行
      </button>

      <div className="mt-4 text-4xl">
        <FontAwesomeIcon icon={faGear} className="animate-spin" />
      </div>

      <div className="mt-4 space-y-1">
        <label className="flex items-center gap-1">
          <input type="checkbox" defaultChecked /> 項目1
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" /> 項目2
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" /> 項目3
        </label>
      </div>
    </main>
  );
};

export default Page;