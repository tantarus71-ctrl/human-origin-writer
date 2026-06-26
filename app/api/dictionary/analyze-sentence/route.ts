import { z } from "zod";
import { jsonResponse } from "@/lib/jsonResponse";
import { analyzeSentenceReferences } from "@/engines/dictionary/lexicalRiskAnalyzer";

const schema = z.object({
  sentence: z.string().min(1),
  transformMode: z.enum(["OFFICE", "LITERARY"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return jsonResponse({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
    }

    const result = await analyzeSentenceReferences(parsed.data.sentence, parsed.data.transformMode);

    return jsonResponse({
      tokens: result.tokens,
      detectedWords: result.detectedWords,
      replacementHints: result.replacementHints,
      riskSummary: result.riskSummary,
    });
  } catch (error) {
    return jsonResponse({
      error: "한국어 문장 참조 분석 중 오류가 발생했습니다.",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
