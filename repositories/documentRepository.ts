import type { HumanOriginDocument } from "@/types/document";
import type { HumanOriginSentence } from "@/types/sentence";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { mapAnalysis } from "./mappers";

const sentenceInclude = {
  scores: true,
  patterns: true,
  problems: true,
  questions: true,
  userInputs: true,
} satisfies Prisma.SentenceInclude;

const documentInclude = {
  sentences: {
    orderBy: [{ paragraphIndex: "asc" }, { sentenceIndex: "asc" }],
    include: sentenceInclude,
  },
} satisfies Prisma.DocumentInclude;

export async function createDocumentWithAnalysis(
  document: HumanOriginDocument,
  sentences: HumanOriginSentence[],
) {
  const created = await prisma.document.create({
    data: {
      id: document.id,
      userId: document.userId,
      title: document.title,
      transformMode: document.transformMode,
      originalText: document.originalText,
      finalText: document.finalText,
      documentType: document.documentType,
      targetTone: document.targetTone,
      documentAiScore: document.documentAiScore,
      humanScore: document.humanScore,
      meaningScore: document.meaningScore,
      status: document.status,
      sentences: {
        create: sentences.map((sentence) => ({
          id: sentence.id,
          paragraphIndex: sentence.paragraphIndex,
          sentenceIndex: sentence.sentenceIndex,
          originalText: sentence.originalText,
          rewrittenText: sentence.rewrittenText,
          aiPatternScore: sentence.aiPatternScore,
          editNecessityScore: sentence.editNecessityScore,
          status: sentence.status,
          scores: {
            create: sentence.scores,
          },
          patterns: {
            create: sentence.patterns.map((pattern) => ({
              patternType: pattern.patternType,
              matchedText: pattern.matchedText,
              severity: pattern.severity,
              startOffset: pattern.startOffset,
              endOffset: pattern.endOffset,
            })),
          },
          problems: {
            create: sentence.problems.map((problem) => ({
              problemType: problem,
              severity: 0.8,
            })),
          },
          questions: {
            create: sentence.questions.map((question) => ({
              questionText: question.questionText,
              inputType: question.inputType,
              isRequired: question.isRequired,
            })),
          },
        })),
      },
    },
    include: documentInclude,
  });

  return mapAnalysis(created);
}

export async function getDocumentAnalysis(documentId: string) {
  const row = await prisma.document.findUnique({
    where: { id: documentId },
    include: documentInclude,
  });

  return row ? mapAnalysis(row) : null;
}

export async function updateDocumentScore(documentId: string, scores: {
  documentAiScore?: number;
  humanScore?: number;
  meaningScore?: number;
  status?: string;
}) {
  return prisma.document.update({
    where: { id: documentId },
    data: scores,
  });
}

export async function finalizeDocument(documentId: string, input: {
  finalText: string;
  humanScore: number;
  meaningScore: number;
  status: string;
}) {
  const row = await prisma.document.update({
    where: { id: documentId },
    data: input,
    include: documentInclude,
  });

  return mapAnalysis(row);
}
