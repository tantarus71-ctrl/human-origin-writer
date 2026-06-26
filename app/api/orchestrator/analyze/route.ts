import { z } from "zod";
import { analyzeWithDualAi } from "@/engines/orchestrator/dualAiOrchestrator";
import { jsonResponse } from "@/lib/jsonResponse";
import type { DocumentType, TargetTone } from "@/types/document";

const schema = z.object({
  transformMode: z.enum(["OFFICE", "LITERARY"]),
  documentType: z.string(),
  targetTone: z.string(),
  text: z.string().min(1),
  datasetVersion: z.string().optional(),
  mode: z.enum(["cost_optimized", "quality_first", "literary_creation"]).optional(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = schema.safeParse(json);

    if (!parsed.success) {
      return jsonResponse({ error: parsed.error.issues[0]?.message ?? "요청 형식이 올바르지 않습니다." }, { status: 400 });
    }

    const result = await analyzeWithDualAi({
      ...parsed.data,
      documentType: parsed.data.documentType as DocumentType,
      targetTone: parsed.data.targetTone as TargetTone,
    });
    return jsonResponse(result);
  } catch (error) {
    return jsonResponse({
      error: "Dual AI 분석 중 오류가 발생했습니다.",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
