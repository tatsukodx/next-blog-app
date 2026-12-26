"use client";
import { useState, useEffect } from "react";
import { apiFetch, toMessage } from "./apiClient";

// AIユーザーが動いた (いいね・投稿した) ことを知らせる合図の名前
export const activityEvent = "blog-activity";

// 画面を開いたときに API からデータを取ってくるカスタムフック
// data が null の間は「読み込み中」。live を true にすると、合図のたびに取り直す
export const useApi = <T>(url: string, live = false) => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false; // 途中で別のページに移動したら結果を捨てる
    const load = async (isFirst: boolean) => {
      try {
        const result = await apiFetch<T>(url);
        if (!ignore) setData(result);
      } catch (e) {
        // 取り直しに失敗したときは、今の表示を残す
        if (!ignore && isFirst) setError(toMessage(e));
      }
    };
    const reload = () => load(false);
    load(true);
    if (live) window.addEventListener(activityEvent, reload);
    return () => {
      ignore = true;
      window.removeEventListener(activityEvent, reload);
    };
  }, [url, live]);

  return { data, setData, error };
};
