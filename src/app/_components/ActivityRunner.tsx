"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/app/_utils/apiClient";
import { activityEvent } from "@/app/_utils/useApi";

type NewPost = { id: string; title: string; userName: string };
const interval = 20 * 1000; // 20秒ごと

// サイトを開いている間、AIユーザーたちを定期的に動かす。新しい記事が出たら知らせる
const ActivityRunner: React.FC = () => {
  const [newPost, setNewPost] = useState<NewPost | null>(null);

  useEffect(() => {
    let isRunning = false;
    const run = async () => {
      if (isRunning || document.hidden) return; // 見ていないときは動かさない
      isRunning = true;
      try {
        const result = await apiFetch<{ newPost: NewPost | null }>(
          "/api/activity",
          "POST",
        );
        if (result.newPost) setNewPost(result.newPost);
        // いいねやコメントが増えているかもしれないので、毎回取り直してもらう
        window.dispatchEvent(new Event(activityEvent));
      } catch (e) {
        console.warn(e);
      } finally {
        isRunning = false;
      }
    };
    const first = setTimeout(run, 3000);
    const timer = setInterval(run, interval);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  // お知らせは8秒で消す
  useEffect(() => {
    if (!newPost) return;
    const timer = setTimeout(() => setNewPost(null), 8000);
    return () => clearTimeout(timer);
  }, [newPost]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-20 z-20 flex justify-center"
    >
      {newPost && (
        <Link
          href={`/posts/${newPost.id}`}
          onClick={() => setNewPost(null)}
          className="pointer-events-auto max-w-md animate-rise rounded-2xl bg-white px-4 py-3 text-sm text-ink shadow-lg"
        >
          <span className="font-bold">{newPost.userName}</span>
          が「{newPost.title}」を投稿しました
        </Link>
      )}
    </div>
  );
};

export default ActivityRunner;
