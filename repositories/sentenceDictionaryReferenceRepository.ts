import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { TransformMode } from "@/types/document";
import type { TextReferenceResult } from "@/engines/dictionary/dictionaryAdapter.types";

function toJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value ?? null)) as Prisma.InputJsonValue;
}

export async function persistSentenceDictionaryReferences(input: {
  documentId?: string;
  sentenceId?: string;
  sourceText: string;
  transformMode: TransformMode;
  reference: TextReferenceResult;
}) {
  try {
    return await prisma.sentenceDictionaryReference.create({
      data: {
        documentId: input.documentId,
        sentenceId: input.sentenceId,
        sourceText: input.sourceText,
        transformMode: input.transformMode,
        tokens: toJson(input.reference.sentences.flatMap((sentence) => sentence.tokens)),
        detectedWords: toJson(input.reference.detectedWords),
        replacementHints: toJson(input.reference.replacementHints),
        riskSummary: toJson(input.reference.riskSummary),
      },
    });
  } catch {
    return null;
  }
}
