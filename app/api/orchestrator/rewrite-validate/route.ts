import { z } from "zod";
import { rewriteValidateWithDualAi } from "@/engines/orchestrator/dualAiOrchestrator";
import { logTransformationLearning } from "@/engines/learning/transformationLogger";
import { jsonResponse } from "@/lib/jsonResponse";
import { persistRewriteDocument } from "@/services/orchestratorPersistence";
import { isLiteraryType, isOfficeType } from "@/engines/common/documentTypeRouter";
import type { DocumentType, TargetTone } from "@/types/document";

const schema = z.object({
  transformMode: z.enum(["OFFICE", "LITERARY"]),
  documentType: z.string(),
  targetTone: z.string(),
  originalText: z.string().min(1),
  userAnswers: z.array(z.object({
    inputType: z.string(),
    answer: z.string(),
  })).default([]),
  targetLength: z.number().int().min(50).max(20000).optional(),
  lengthMode: z.enum(["around", "minimum", "maximum"]).optional(),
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
    const requestedDocumentType = parsed.data.documentType as DocumentType;
    const documentType = parsed.data.transformMode === "OFFICE"
      ? isOfficeType(requestedDocumentType) ? requestedDocumentType : "business_report"
      : isLiteraryType(requestedDocumentType) ? requestedDocumentType : "essay";

    const result = await rewriteValidateWithDualAi({
      ...parsed.data,
      documentType,
      targetTone: parsed.data.targetTone as TargetTone,
    });
    const persisted = await persistRewriteDocument({
      transformMode: parsed.data.transformMode,
      documentType,
      targetTone: parsed.data.targetTone as TargetTone,
      originalText: parsed.data.originalText,
      finalText: result.consensus.finalRewrite,
      userAnswers: parsed.data.userAnswers,
      runId: result.runId,
      finalScore: result.consensus.finalScore,
      humanScore: result.qualityGate?.humanOriginScore ?? result.geminiValidation.userInputReflectionScore,
      meaningScore: result.geminiValidation.meaningPreservationScore,
      validationStatus: result.geminiValidation.validationStatus,
    });
    const learningLog = await logTransformationLearning({
      documentId: persisted.documentId,
      sentenceId: persisted.sentenceId,
      runId: result.runId,
      transformMode: parsed.data.transformMode,
      genre: documentType,
      originalText: parsed.data.originalText,
      firstRewrite: result.chatgptRewrite,
      finalText: result.consensus.finalRewrite,
      userAnswers: parsed.data.userAnswers,
      modelResult: result.modelDiagnostics,
      validation: result.geminiValidation,
      consensusResult: result.consensus,
      completionSummary: result.completionSummary,
      scores: {
        aiDetectingAfter: result.completionSummary?.scores.aiPatternResidualScore,
        humanOriginAfter: result.qualityGate?.humanOriginScore ?? result.geminiValidation.userInputReflectionScore,
        genreCompletionScore: result.businessPlanSummary?.businessPlanScore ?? result.completionSummary?.totalScore,
        meaningPreservationScore: result.geminiValidation.meaningPreservationScore,
        rewriteQualityScore: result.qualityGate?.rewriteQualityScore ?? result.consensus.finalScore,
        clicheRiskScore: result.completionSummary?.scores.clicheRiskScore,
      },
      userAction: "GENERATED",
    });

    return jsonResponse({ ...result, ...persisted, learningLog });
  } catch (error) {
    return jsonResponse({
      error: "Dual AI 재작성 검증 중 오류가 발생했습니다.",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
