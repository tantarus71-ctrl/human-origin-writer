import { z } from "zod";
import { humanizeAgain } from "@/engines/orchestrator/humanizeAgainOrchestrator";
import { logTransformationLearning } from "@/engines/learning/transformationLogger";
import { isLiteraryType, isOfficeType } from "@/engines/common/documentTypeRouter";
import { jsonResponse } from "@/lib/jsonResponse";
import { persistHumanizePass } from "@/services/orchestratorPersistence";
import type { DocumentType, TargetTone } from "@/types/document";

const schema = z.object({
  documentId: z.string().optional(),
  transformMode: z.enum(["OFFICE", "LITERARY"]),
  documentType: z.string(),
  targetTone: z.string(),
  originalText: z.string().min(1),
  firstRewrite: z.string().min(1),
  userAnswers: z.array(z.object({
    inputType: z.string(),
    answer: z.string(),
  })).default([]),
  remainingPatterns: z.array(z.string()).default([]),
  targetLength: z.number().int().min(50).max(20000).optional(),
  lengthMode: z.enum(["around", "minimum", "maximum"]).optional(),
  currentScores: z.object({
    aiDetectingScoreBefore: z.number(),
    aiDetectingScoreAfter: z.number(),
    humanOriginScoreBefore: z.number(),
    humanOriginScoreAfter: z.number(),
    rewriteQualityScoreBefore: z.number(),
    rewriteQualityScoreAfter: z.number(),
    meaningPreservationScore: z.number(),
  }),
  datasetVersion: z.string().optional(),
  passLevel: z.enum(["SECOND", "THIRD"]).optional(),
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

    const result = await humanizeAgain({
      ...parsed.data,
      documentType,
      targetTone: parsed.data.targetTone as TargetTone,
    });

    const persisted = await persistHumanizePass({
      documentId: parsed.data.documentId,
      transformMode: parsed.data.transformMode,
      documentType,
      originalText: parsed.data.originalText,
      beforeText: parsed.data.firstRewrite,
      afterText: result.secondRewrite,
      passLevel: parsed.data.passLevel ?? "SECOND",
      humanScore: result.qualityGate?.humanOriginScore ?? result.scores.humanOriginScoreSecondAfter,
      meaningScore: result.scores.meaningPreservationScore,
      qualityScore: result.qualityGate?.rewriteQualityScore ?? result.scores.rewriteQualityScoreSecondAfter,
      validationStatus: result.validation.validationStatus,
    });
    const learningLog = await logTransformationLearning({
      documentId: persisted?.documentId ?? parsed.data.documentId,
      sentenceId: persisted?.sentenceId,
      transformMode: parsed.data.transformMode,
      genre: documentType,
      originalText: parsed.data.originalText,
      firstRewrite: parsed.data.firstRewrite,
      secondRewrite: result.secondRewrite,
      finalText: result.secondRewrite,
      userAnswers: parsed.data.userAnswers,
      modelResult: result.modelDiagnostics,
      validation: {
        validationStatus: result.validation.validationStatus,
        meaningPreservationScore: result.validation.meaningPreservationScore,
        userInputReflectionScore: result.validation.userInputReflectionScore,
        unsupportedFactAdded: result.validation.unsupportedFactAdded,
        overclaimAdded: result.validation.overclaimAdded,
      },
      completionSummary: result.completionSummary,
      scores: {
        aiDetectingBefore: result.scores.aiDetectingScoreBefore,
        aiDetectingAfter: result.scores.aiDetectingScoreSecondAfter,
        humanOriginBefore: result.scores.humanOriginScoreBefore,
        humanOriginAfter: result.qualityGate?.humanOriginScore ?? result.scores.humanOriginScoreSecondAfter,
        genreCompletionScore: result.businessPlanSummary?.businessPlanScore ?? result.completionSummary?.totalScore,
        meaningPreservationScore: result.scores.meaningPreservationScore,
        rewriteQualityScore: result.qualityGate?.rewriteQualityScore ?? result.scores.rewriteQualityScoreSecondAfter,
        clicheRiskScore: result.completionSummary?.scores.clicheRiskScore,
      },
      userAction: "GENERATED",
    });

    return jsonResponse({ ...result, persisted, learningLog });
  } catch (error) {
    return jsonResponse({
      error: "2차 인간화 처리 중 오류가 발생했습니다.",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
