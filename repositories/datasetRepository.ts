import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type DatasetRecordInput = {
  id?: string;
  datasetVersion: string;
  documentGroup: string;
  documentType: string;
  targetTone: string;
  originalAiText: string;
  language?: string;
  source?: string;
  metadata?: Record<string, unknown>;
  approvedForTraining?: boolean;
  split?: { split: string; reason?: string; metadata?: Record<string, unknown> };
  chunks?: Array<{ chunkType: string; chunkText: string; embedding?: unknown; metadata?: Record<string, unknown> }>;
  labels?: Array<{ labelType: string; labelGroup: string; labelCode: string; labelText?: string; severity?: number; metadata?: Record<string, unknown> }>;
  questions?: Array<{ inputType: string; questionText: string; isRequired?: boolean; questionOrder?: number; metadata?: Record<string, unknown> }>;
  userAnswers?: Array<{ questionOrder?: number; answerKey?: string; answerText: string; answerJson?: Record<string, unknown> }>;
  rewrites?: Array<{ rewriteType: string; rewrittenText: string; rewriteReason?: string; appliedLabels?: unknown }>;
  scores?: Record<string, unknown>;
  validation?: Record<string, unknown>;
  failureCases?: Array<{ failureType: string; description: string; riskLevel?: string; badRewriteText?: string; metadata?: Record<string, unknown> }>;
};

const recordInclude = {
  chunks: true,
  labels: true,
  questions: { orderBy: { questionOrder: "asc" as const } },
  userAnswers: true,
  rewrites: true,
  scores: true,
  validation: true,
  failureCases: true,
  split: true,
};

function json(value: unknown): Prisma.InputJsonValue | undefined {
  return value === undefined ? undefined : value as Prisma.InputJsonValue;
}

function scoreData(scores?: Record<string, unknown>) {
  return scores ? { create: scores as Prisma.DatasetScoreUncheckedCreateWithoutRecordInput } : undefined;
}

function validationData(validation?: Record<string, unknown>) {
  return validation ? { create: validation as Prisma.DatasetValidationUncheckedCreateWithoutRecordInput } : undefined;
}

export async function createDatasetRecord(input: DatasetRecordInput) {
  const created = await prisma.datasetRecord.create({
    data: {
      id: input.id,
      datasetVersion: input.datasetVersion,
      documentGroup: input.documentGroup,
      documentType: input.documentType,
      targetTone: input.targetTone,
      originalAiText: input.originalAiText,
      language: input.language ?? "ko",
      source: input.source,
      metadata: json(input.metadata),
      approvedForTraining: input.approvedForTraining ?? false,
      split: input.split ? { create: { ...input.split, metadata: json(input.split.metadata) } } : undefined,
      chunks: input.chunks?.length
        ? { create: input.chunks.map((chunk) => ({ ...chunk, embedding: json(chunk.embedding), metadata: json(chunk.metadata) })) }
        : undefined,
      labels: input.labels?.length
        ? { create: input.labels.map((label) => ({ ...label, metadata: json(label.metadata) })) }
        : undefined,
      questions: input.questions?.length
        ? { create: input.questions.map((question) => ({ ...question, metadata: json(question.metadata) })) }
        : undefined,
      rewrites: input.rewrites?.length
        ? { create: input.rewrites.map((rewrite) => ({ ...rewrite, appliedLabels: json(rewrite.appliedLabels) })) }
        : undefined,
      scores: scoreData(input.scores),
      validation: validationData(input.validation),
      failureCases: input.failureCases?.length
        ? { create: input.failureCases.map((failure) => ({ ...failure, metadata: json(failure.metadata) })) }
        : undefined,
    },
    include: recordInclude,
  });

  if (input.userAnswers?.length) {
    const questions = [...created.questions].sort((a, b) => a.questionOrder - b.questionOrder);
    await prisma.datasetUserAnswer.createMany({
      data: input.userAnswers.map((answer) => {
        const question = answer.questionOrder === undefined ? undefined : questions[answer.questionOrder];
        return {
          recordId: created.id,
          questionId: question?.id,
          answerKey: answer.answerKey,
          answerText: answer.answerText,
          answerJson: json(answer.answerJson),
        };
      }),
    });
  }

  return getDatasetRecordById(created.id);
}

export async function listDatasetRecords(filters: {
  documentGroup?: string;
  documentType?: string;
  datasetVersion?: string;
  split?: string;
  approvedForTraining?: boolean;
  take?: number;
} = {}) {
  return prisma.datasetRecord.findMany({
    where: {
      documentGroup: filters.documentGroup,
      documentType: filters.documentType,
      datasetVersion: filters.datasetVersion,
      approvedForTraining: filters.approvedForTraining,
      split: filters.split ? { split: filters.split } : undefined,
    },
    include: recordInclude,
    orderBy: { createdAt: "desc" },
    take: filters.take ?? 50,
  });
}

export async function getDatasetRecordById(id: string) {
  return prisma.datasetRecord.findUnique({
    where: { id },
    include: recordInclude,
  });
}

export async function getDatasetStats() {
  const [total, approved, byGroup, byType, bySplit, labels, failures] = await Promise.all([
    prisma.datasetRecord.count(),
    prisma.datasetRecord.count({ where: { approvedForTraining: true } }),
    prisma.datasetRecord.groupBy({ by: ["documentGroup"], _count: true }),
    prisma.datasetRecord.groupBy({ by: ["documentType"], _count: true }),
    prisma.datasetSplit.groupBy({ by: ["split"], _count: true }),
    prisma.datasetLabel.groupBy({ by: ["labelGroup"], _count: true }),
    prisma.datasetFailureCase.groupBy({ by: ["failureType"], _count: true }),
  ]);

  return { total, approved, byGroup, byType, bySplit, labels, failures };
}
