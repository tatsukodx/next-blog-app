// 自作APIを呼び出す共通の関数
// 失敗したら、API が返した error の文を持つ Error を投げる
export const apiFetch = async <T>(
  url: string,
  method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
  body?: unknown,
): Promise<T> => {
  const response = await fetch(url, {
    method,
    cache: "no-store",
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? `通信に失敗しました (${response.status})`);
  }
  return data as T;
};

export const toMessage = (e: unknown): string =>
  e instanceof Error ? e.message : "予期せぬエラーが発生しました";
