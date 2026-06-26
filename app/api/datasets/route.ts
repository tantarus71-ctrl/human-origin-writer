import { z } from "zod";
import { jsonResponse } from "@/lib/jsonResponse";
import { createDatasetRecord, listDatasetRecords } from "@/repositories/datasetRepository";

const datasetRecordSchema = z.object({
  id: z.string().optional(),
  datasetVersion: z.string().min(1),
  documentGroup: z.string().min(1),
  documentType: z.string().min(1),
  targetTone: z.string().min(1),
  originalAiText: z.string().min(1),
  language: z.string().optional(),
  source: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  approvedForTraining: z.boolean().optional(),
  split: z.object({
    split: z.enum(["train", "eval", "test"]),
    reason: z.string().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  }).optional(),
  chunks: z.array(z.object({
    chunkType: z.string(),
    chunkText: z.string(),
    embedding: z.unknown().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })).optional(),
  labels: z.array(z.object({
    labelType: z.string(),
    labelGroup: z.string(),
    labelCode: z.string(),
    labelText: z.string().optional(),
    severity: z.number().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })).optional(),
  questions: z.array(z.object({
    inputType: z.string(),
    questionText: z.string(),
    isRequired: z.boolean().optional(),
    questionOrder: z.number().int().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })).optional(),
  userAnswers: z.array(z.object({
    questionOrder: z.number().int().optional(),
    answerKey: z.string().optional(),
    answerText: z.string(),
    answerJson: z.record(z.string(), z.unknown()).optional(),
  })).optional(),
  rewrites: z.array(z.object({
    rewriteType: z.string(),
    rewrittenText: z.string(),
    rewriteReason: z.string().optional(),
    appliedLabels: z.unknown().optional(),
  })).optional(),
  scores: z.record(z.string(), z.unknown()).optional(),
  validation: z.record(z.string(), z.unknown()).optional(),
  failureCases: z.array(z.object({
    failureType: z.string(),
    description: z.string(),
    riskLevel: z.string().optional(),
    badRewriteText: z.string().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
  })).optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const records = await listDatasetRecords({
    documentGroup: searchParams.get("documentGroup") ?? undefined,
    documentType: searchParams.get("documentType") ?? undefined,
    datasetVersion: searchParams.get("datasetVersion") ?? undefined,
    split: searchParams.get("split") ?? undefined,
    approvedForTraining: searchParams.has("approvedForTraining")
      ? searchParams.get("approvedForTraining") === "true"
      : undefined,
    take: searchParams.has("take") ? Number(searchParams.get("take")) : undefined,
  });

  return jsonResponse({ records });
}

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = datasetRecordSchema.safeParse(json);

  if (!parsed.success) {
    return jsonResponse({ error: parsed.error.issues[0]?.message ?? "유효하지 않은 데이터셋 요청입니다." }, { status: 400 });
  }

  const record = await createDatasetRecord(parsed.data);
  return jsonResponse({ record }, { status: 201 });
}
