import { NextRequest } from "next/server";
import { z } from "zod";
import { classifyTransformationFailures } from "@/engines/learning/failureClassifier";
import { jsonResponse } from "@/lib/jsonResponse";
import type { TransformMode } from "@/types/document";

const schema = z.object({
  transformMode: z.enum(["OFFICE", "LITERARY"]),
  genre: z.string().optional(),
  originalText: z.string().min(1),
  finalText: z.string().optional(),
  scores: z.record(z.string(), z.number().optional()).default({}),
  validation: z.object({
    validationStatus: z.string().optional(),
    meaningPreservationScore: z.number().optional(),
    userInputReflectionScore: z.number().optional(),
    unsupportedFactAdded: z.boolean().optional(),
    overclaimAdded: z.boolean().optional(),
  }).optional(),
  userAction: z.enum(["GENERATED", "APPROVED", "EDITED", "REJECTED", "COPIED", "DOWNLOADED", "REWRITE_REQUESTED"]).optional(),
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const labels = classifyTransformationFailures({
    ...body,
    transformMode: body.transformMode as TransformMode,
    scores: body.scores,
  });
  return jsonResponse({ count: labels.length, labels });
}
