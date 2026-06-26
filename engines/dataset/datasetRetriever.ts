import type { DocumentType, TransformMode } from "@/types/document";
import type { RetrievedDatasetContext } from "@/engines/adapters/modelAdapter.types";
import { prisma } from "@/lib/db";

function tokenize(text: string) {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((token) => token.length >= 2),
  );
}

function overlapScore(source: string, target: string) {
  const sourceTokens = tokenize(source);
  const targetTokens = tokenize(target);
  if (!sourceTokens.size || !targetTokens.size) return 0;
  let overlap = 0;
  for (const token of sourceTokens) {
    if (targetTokens.has(token)) overlap += 1;
  }
  return overlap / Math.max(sourceTokens.size, 1);
}

function metadataRaw(record: { metadata: unknown }) {
  const metadata = record.metadata;
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return {};
  const raw = (metadata as { raw?: unknown }).raw;
  return raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function rewriteTexts(record: {
  originalAiText: string;
  rewrites: Array<{ rewrittenText: string }>;
  metadata: unknown;
}) {
  const raw = metadataRaw(record);
  const fromChildren = record.rewrites.map((rewrite) => rewrite.rewrittenText).filter(Boolean);
  const fromRaw = [
    raw.human_rewrite,
    raw.final_rewrite,
    raw.rewritten_text,
    raw.good_human_sentence,
    raw.corrected_rewrite,
  ].map(stringValue).filter(Boolean) as string[];

  return [...fromChildren, ...fromRaw]
    .filter((text, index, list) => list.indexOf(text) === index)
    .filter((text) => text !== record.originalAiText);
}

function questionTemplates(record: {
  questions: Array<{ id: string; inputType: string; questionText: string }>;
  metadata: unknown;
}) {
  const raw = metadataRaw(record);
  const rawQuestions = Array.isArray(raw.generated_questions)
    ? raw.generated_questions
    : Array.isArray(raw.required_questions)
      ? raw.required_questions
      : [];
  const fromRaw = rawQuestions.map((question, index) => {
    if (typeof question === "string") {
      return { id: `raw-question-${index}`, inputType: "AUTHOR_OPINION", questionText: question };
    }
    if (question && typeof question === "object") {
      const item = question as Record<string, unknown>;
      return {
        id: `raw-question-${index}`,
        inputType: stringValue(item.input_type) ?? stringValue(item.inputType) ?? "AUTHOR_OPINION",
        questionText: stringValue(item.question) ?? stringValue(item.question_text) ?? stringValue(item.questionText) ?? "",
      };
    }
    return undefined;
  }).filter((question): question is { id: string; inputType: string; questionText: string } =>
    Boolean(question?.questionText),
  );

  return [...record.questions, ...fromRaw];
}

function failureExamples(record: {
  failureCases: Array<{ id: string; failureType: string; badRewriteText: string | null; description: string }>;
  metadata: unknown;
}) {
  const raw = metadataRaw(record);
  const labels = Array.isArray(raw.failure_labels)
    ? raw.failure_labels
    : Array.isArray(raw.failure_types)
      ? raw.failure_types
      : [];
  const fromRaw = labels.map((label, index) => ({
    id: `raw-failure-${index}`,
    failureType: String(label),
    badRewriteText: stringValue(raw.bad_rewrite),
    description: `Failure label from raw dataset: ${String(label)}`,
  }));

  if (!fromRaw.length && stringValue(raw.bad_rewrite)) {
    fromRaw.push({
      id: "raw-failure-bad-rewrite",
      failureType: "BAD_REWRITE",
      badRewriteText: stringValue(raw.bad_rewrite),
      description: "Bad rewrite sample from raw dataset",
    });
  }

  return [...record.failureCases.map((failure) => ({
    id: failure.id,
    failureType: failure.failureType,
    badRewriteText: failure.badRewriteText ?? undefined,
    description: failure.description,
  })), ...fromRaw];
}

export async function retrieveDatasetContext(input: {
  text: string;
  transformMode: TransformMode;
  documentType: DocumentType;
  datasetVersion: string;
  topK?: number;
}): Promise<RetrievedDatasetContext> {
  const documentGroup = input.transformMode === "OFFICE" ? "office" : "literary";
  const candidates = await prisma.datasetRecord.findMany({
    where: {
      datasetVersion: input.datasetVersion,
      OR: [
        { documentGroup },
        { documentType: input.documentType },
        { documentGroup: "core" },
      ],
    },
    include: {
      questions: { orderBy: { questionOrder: "asc" } },
      rewrites: true,
      failureCases: true,
      validation: true,
      scores: true,
    },
    take: 5000,
  });

  const ranked = candidates
    .map((record) => ({
      record,
      score: overlapScore(input.text, `${record.originalAiText} ${record.documentType} ${record.targetTone}`),
    }))
    .sort((a, b) => b.score - a.score);

  const top = ranked.slice(0, input.topK ?? 8);
  const rewriteRows = ranked.filter((item) => rewriteTexts(item.record).length > 0).slice(0, 8);
  const questionRows = ranked.filter((item) => questionTemplates(item.record).length > 0).slice(0, 8);
  const failureRows = ranked.filter((item) => failureExamples(item.record).length > 0).slice(0, 6);
  const validationRows = ranked.filter((item) => item.record.validation).slice(0, 6);

  return {
    similarAiSentences: top.map(({ record, score }) => ({
      id: record.id,
      text: record.originalAiText,
      score: Math.round(score * 100),
    })),
    rewritePairs: rewriteRows.flatMap(({ record }) =>
      rewriteTexts(record).slice(0, 1).map((rewrite) => ({
        id: record.id,
        original: record.originalAiText,
        rewrite,
      })),
    ),
    questionTemplates: questionRows.flatMap(({ record }) =>
      questionTemplates(record).slice(0, 3).map((question) => ({
        id: question.id,
        inputType: question.inputType,
        questionText: question.questionText,
      })),
    ).slice(0, 8),
    failureCases: failureRows.flatMap(({ record }) =>
      failureExamples(record).slice(0, 2).map((failure) => ({
        id: failure.id,
        failureType: failure.failureType,
        badRewriteText: failure.badRewriteText,
        description: failure.description,
      })),
    ).slice(0, 8),
    validationExamples: validationRows.map(({ record }) => ({
      id: record.id,
      meaningPreservationScore: record.validation?.meaningPreservationScore ?? undefined,
      validationStatus: record.validation?.validationStatus,
    })),
  };
}
