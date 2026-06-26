import { NextResponse } from "next/server";
import { calculateDashboardScores } from "@/engines/score/aiDetectingScoreCalculator";
import { getDocumentAnalysis } from "@/services/documentService";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const result = await getDocumentAnalysis(id);

  if (!result) {
    return NextResponse.json({ error: "문서를 찾을 수 없습니다." }, { status: 404 });
  }

  return NextResponse.json({
    ...result.document,
    dashboardScores: calculateDashboardScores(result.sentences, {
      humanOriginScore: result.document.humanScore,
      meaningPreservationScore: result.document.meaningScore,
      rewriteQualityScore:
        result.document.humanScore && result.document.meaningScore
          ? Math.round((result.document.humanScore + result.document.meaningScore) / 2)
          : undefined,
    }),
  });
}
