import { jsonResponse } from "@/lib/jsonResponse";
import { analyzeDocumentSchema } from "@/lib/validators";
import { analyzeDocument } from "@/services/documentService";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = analyzeDocumentSchema.safeParse(json);

    if (!parsed.success) {
      return jsonResponse({ error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다." }, { status: 400 });
    }

    const result = await analyzeDocument(parsed.data);

    return jsonResponse({
      documentId: result.document.id,
      transformMode: result.transformMode,
      documentAiScore: result.document.documentAiScore,
      dashboardScores: result.dashboardScores,
      summary: result.summary,
      nextUrl: `/documents/${result.document.id}/analysis`,
    });
  } catch (error) {
    return jsonResponse({
      error: "문서 분석 중 오류가 발생했습니다.",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
