// Gemini API を呼び出す。APIキーを隠すため、サーバー側だけで使う

// 上から順に試す。混雑や時間切れのときは次のモデルに切り替える
// 短い文章を書くだけなので、返事の速い軽量モデルを先にしている
const models = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
];

export class GeminiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

// Gemini のレスポンスのうち、使う部分だけの型
type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
};

const callModel = async (model: string, apiKey: string, body: string) => {
  try {
    return await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body,
        signal: AbortSignal.timeout(20_000), // 20秒で打ち切る
      },
    );
  } catch (e) {
    // 時間切れや通信エラーも「使えなかった」という返事 (504) として扱う
    console.warn(`${model}:`, e instanceof Error ? e.message : e);
    return new Response(null, { status: 504 });
  }
};

// instruction: AIへの指示 / input: 材料になる文章 / schema: 返してほしいJSONの形
export const generateJson = async (
  instruction: string,
  input: string,
  schema: object,
): Promise<unknown> => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError("GEMINI_API_KEY が .env に設定されていません", 500);
  }
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: instruction }] },
    contents: [{ role: "user", parts: [{ text: input }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });

  let response = await callModel(models[0], apiKey, body);
  for (const model of models.slice(1)) {
    // 429: 回数の上限 / 404: モデルが無い / 500番台: 混雑や障害
    const { status } = response;
    if (status !== 429 && status !== 404 && status < 500) break;
    console.warn(`Gemini ${status} のため ${model} に切り替えます`);
    response = await callModel(model, apiKey, body);
  }

  if (!response.ok) {
    console.error("Gemini API:", response.status, await response.text());
    if (response.status === 429) {
      throw new GeminiError(
        "AIの利用回数の上限に達しました。時間をおいて試してください",
        429,
      );
    }
    if (response.status === 503 || response.status === 504) {
      throw new GeminiError(
        "AIが混み合っています。少し待ってから試してください",
        503,
      );
    }
    throw new GeminiError(
      `AIから返事をもらえませんでした (${response.status})`,
      502,
    );
  }

  const data = (await response.json()) as GeminiResponse;
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((part) => !part.thought)
    .map((part) => part.text ?? "")
    .join("");
  try {
    return JSON.parse(text);
  } catch {
    throw new GeminiError("AIの返事を読み取れませんでした", 502);
  }
};
