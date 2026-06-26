import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { classifyTransformationFailures } from "./failureClassifier";
import { decideDatasetPromotion, qualityGradeFromScores } from "./datasetPromotionDecider";
import { createErrorNotes } from "./errorNoteGenerator";
import type { TransformationLearningInput } from "./learningTypes";

function numberOrNull(value?: number) {
  return Number.isFinite(value) ? value : null;
}

export async function logTransformationLearning(input: TransformationLearningInput) {
  const userAction = input.userAction ?? "GENERATED";
  const failureLabels = classifyTransformationFailures(input);
  const validationStatus = input.validation?.validationStatus;
  const grade = qualityGradeFromScores({ scores: input.scores, validationStatus, failureLabels });
  const promotion = decideDatasetPromotion({ userAction, scores: input.scores, validationStatus, failureLabels });
  const finalText = input.finalText ?? input.secondRewrite ?? input.firstRewrite;
  const errorNotes = createErrorNotes(failureLabels, finalText, undefined);

  return prisma.$transaction(async (tx) => {
    const logId = randomUUID();
    const scoreId = randomUUID();
    const queueId = randomUUID();
    await tx.$executeRaw`
      INSERT INTO "transformation_logs" (
        "id", "documentId", "sentenceId", "runId", "transformMode", "genre",
        "originalText", "firstRewrite", "secondRewrite", "finalText",
        "userAnswers", "ruleResult", "modelResult", "validation", "consensusResult",
        "userAction", "qualityGrade", "approvedForDataset"
      )
      VALUES (
        ${logId}, ${input.documentId ?? null}, ${input.sentenceId ?? null}, ${input.runId ?? null},
        ${input.transformMode}, ${input.genre ?? null}, ${input.originalText}, ${input.firstRewrite ?? null},
        ${input.secondRewrite ?? null}, ${finalText ?? null}, ${JSON.stringify(input.userAnswers ?? null)}::jsonb,
        ${JSON.stringify(input.ruleResult ?? null)}::jsonb, ${JSON.stringify(input.modelResult ?? null)}::jsonb,
        ${JSON.stringify(input.validation ?? null)}::jsonb, ${JSON.stringify(input.consensusResult ?? null)}::jsonb,
        ${userAction}, ${promotion.qualityGrade ?? grade}, false
      )
    `;

    await tx.$executeRaw`
      INSERT INTO "transformation_scores" (
        "id", "logId", "aiDetectingBefore", "aiDetectingAfter", "humanOriginBefore",
        "humanOriginAfter", "genreCompletionScore", "meaningPreservationScore",
        "rewriteQualityScore", "clicheRiskScore", "rawScores"
      )
      VALUES (
        ${scoreId}, ${logId}, ${numberOrNull(input.scores.aiDetectingBefore)},
        ${numberOrNull(input.scores.aiDetectingAfter)}, ${numberOrNull(input.scores.humanOriginBefore)},
        ${numberOrNull(input.scores.humanOriginAfter)}, ${numberOrNull(input.scores.genreCompletionScore)},
        ${numberOrNull(input.scores.meaningPreservationScore)}, ${numberOrNull(input.scores.rewriteQualityScore)},
        ${numberOrNull(input.scores.clicheRiskScore)}, ${JSON.stringify(input.scores)}::jsonb
      )
    `;

    for (const note of errorNotes) {
      await tx.$executeRaw`
        INSERT INTO "error_notes" (
          "id", "logId", "errorType", "errorGroup", "severity", "detectedBy",
          "explanation", "badText", "correctedText", "recommendedFix", "status"
        )
        VALUES (
          ${randomUUID()}, ${logId}, ${note.errorType}, ${note.errorGroup}, ${note.severity},
          ${note.detectedBy}, ${note.explanation}, ${note.badText ?? null}, ${note.correctedText ?? null},
          ${note.recommendedFix}, ${note.status}
        )
      `;
    }

    await tx.$executeRaw`
      INSERT INTO "dataset_improvement_queue" (
        "id", "sourceLogId", "candidateType", "genre", "transformMode",
        "originalText", "badRewrite", "goodRewrite", "labels", "scores",
        "reviewStatus", "approvedForTraining", "qualityGrade"
      )
      VALUES (
        ${queueId}, ${logId}, ${promotion.candidateType}, ${input.genre ?? null}, ${input.transformMode},
        ${input.originalText}, ${promotion.candidateType === "FAILURE_CASE" ? finalText ?? null : null},
        ${promotion.candidateType === "GOOD_REWRITE_PAIR" ? finalText ?? null : null},
        ${JSON.stringify(failureLabels.map((label) => label.errorType))}::jsonb,
        ${JSON.stringify(input.scores)}::jsonb, ${promotion.approvedForReview ? "PENDING" : "WATCH"},
        false, ${promotion.qualityGrade}
      )
    `;

    return {
      logId,
      failureLabels,
      qualityGrade: promotion.qualityGrade,
      candidateType: promotion.candidateType,
      errorNoteCount: errorNotes.length,
    };
  });
}
