import { NextResponse } from "next/server";
import { GeminiError } from "@/lib/gemini";

export const errorResponse = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

// Prisma のエラーかどうかを、エラーコードで見分ける
// P2002: 重複している / P2025: 対象が見つからない
export const hasPrismaCode = (e: unknown, code: string): boolean =>
  typeof e === "object" && e !== null && "code" in e && e.code === code;

// JSON として読めなければ null を返す
export const readJson = async (req: Request): Promise<unknown> => {
  try {
    return await req.json();
  } catch {
    return null;
  }
};

// Gemini の失敗ならその理由を、それ以外なら決まった文を返す
export const aiErrorResponse = (e: unknown, fallback: string) => {
  if (e instanceof GeminiError) return errorResponse(e.message, e.status);
  console.error(e);
  return errorResponse(fallback, 500);
};
