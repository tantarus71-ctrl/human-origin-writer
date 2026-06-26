import { jsonResponse } from "@/lib/jsonResponse";
import { listHighRiskSentenceDiagnostics } from "@/repositories/sentencePatternDiagnosticRepository";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const sentences = await listHighRiskSentenceDiagnostics(id);
  return jsonResponse({ sentences });
}
