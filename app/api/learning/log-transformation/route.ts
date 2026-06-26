import { NextRequest } from "next/server";
import { z } from "zod";
import { logTransformationLearning } from "@/engines/learning/transformationLogger";
import { jsonResponse } from "@/lib/jsonResponse";
import type { TransformMode } from "@/types/document";

const schema = z.object({
  documentId: z.string().optional(),
  sentenceId: z.string().optional(),
  runId: z.string().optional(),
  transformMode: z.enum(["OFFICE", "LITERARY"]),
  genre: z.string().optional(),
  originalText: z.string().min(1),
  firstRewrite: z.string().optional(),
  secondRewrite: z.string().optional(),
  finalText: z.string().optional(),
  userAnswers: z.unknown().optional(),
  ruleResult: z.unknown().optional(),
  modelResult: z.unknown().optional(),
  validation: z.object({
    validationStatus: z.string().optional(),
    meaningPreservationScore: z.number().optional(),
    userInputReflectionScore: z.number().optional(),
    unsupportedFactAdded: z.boolean().optional(),
    overclaimAdded: z.boolean().optional(),
  }).optional(),
  consensusResult: z.record(z.string(), z.unknown()).optional(),
  completionSummary: z.object({
    totalScore: z.number().optional(),
    scores: z.object({
      clicheRiskScore: z.number().optional(),
      aiPatternResidualScore: z.number().optional(),
      userReflectionScore: z.number().optional(),
      preservationScore: z.number().optional(),
    }).optional(),
  }).optional(),
  scores: z.object({
    aiDetectingBefore: z.number().optional(),
    aiDetectingAfter: z.number().optional(),
    humanOriginBefore: z.number().optional(),
    humanOriginAfter: z.number().optional(),
    genreCompletionScore: z.number().optional(),
    meaningPreservationScore: z.number().optional(),
    rewriteQualityScore: z.number().optional(),
    clicheRiskScore: z.number().optional(),
  }),
  userAction: z.enum(["GENERATED", "APPROVED", "EDITED", "REJECTED", "COPIED", "DOWNLOADED", "REWRITE_REQUESTED"]).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = schema.parse(await request.json());
    const result = await logTransformationLearning({
      ...body,
      transformMode: body.transformMode as TransformMode,
    });
    return jsonResponse(result);
  } catch (error) {
    return jsonResponse({
      error: "learning log creation failed",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
