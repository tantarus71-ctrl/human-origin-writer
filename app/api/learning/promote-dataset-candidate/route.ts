import { NextRequest } from "next/server";
import { z } from "zod";
import { decideDatasetPromotion } from "@/engines/learning/datasetPromotionDecider";
import { jsonResponse } from "@/lib/jsonResponse";

const schema = z.object({
  userAction: z.enum(["GENERATED", "APPROVED", "EDITED", "REJECTED", "COPIED", "DOWNLOADED", "REWRITE_REQUESTED"]),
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
  validationStatus: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const result = decideDatasetPromotion({
    ...body,
    failureLabels: [],
  });
  return jsonResponse(result);
}
