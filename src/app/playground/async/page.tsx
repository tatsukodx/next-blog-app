"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGear } from "@fortawesome/free-solid-svg-icons";

const syncTask = (name: string) => {
  console.log(`同期処理 ${name} が完了しました`);
};

// ↓ 新しい：2秒「待つ」だけの非同期の作業
const delayedAsyncTask = async (delay: number) => {
  await new Promise((resolve) => setTimeout(resolve, delay));
  console.log("非同期処理 delayedAsyncTask が完了しました");
  return Math.floor(Math.random() * 10);
};

// ↓ ボタンを押したときの処理
const asyncProcess = async () => {
  console.log("関数 asyncProcess を開始します");
  syncTask("処理1");
  delayedAsyncTask(2000);   // ← await なし！
  syncTask("処理2");
  syncTask("処理3");
  console.log("関数 asyncProcess の最後に到達");
};

const Page: React.FC = () => {
  return (
    <main>
      <div className="mb-3 text-2xl font-bold">非同期処理を理解するための実験1</div>

      <button
        type="button"
        onClick={asyncProcess}
        className="rounded-md bg-indigo-500 px-3 py-1 font-bold text-white hover:bg-indigo-600"
      >
        非同期処理の実行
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