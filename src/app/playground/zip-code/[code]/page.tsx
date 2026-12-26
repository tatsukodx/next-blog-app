"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

const endpoint = "https://zipcloud.ibsnet.co.jp/api/search";

const Page: React.FC = () => {
  const { code } = useParams() as { code: string };
  const [response, setResponse] = useState("APIからデータを取得中...");

  useEffect(() => {
    const fetchAddressFromZipCode = async () => {
      const res = await fetch(`${endpoint}?zipcode=${code}`, {
        method: "GET",
      });
      const data = await res.json();
      setResponse(JSON.stringify(data, null, 2));
    };
    fetchAddressFromZipCode();
  }, [code]);

  return (
    <main>
      <div className="mb-3 text-2xl font-bold">郵便番号 {code} の検索</div>
      <div className="mb-1 font-bold">実行結果</div>
      <pre className="rounded-md bg-slate-100 p-3 text-sm text-slate-900">{response}</pre>
    </main>
  );
};

export default Page;