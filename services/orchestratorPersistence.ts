import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { UserAnswerInput } from "@/engines/adapters/modelAdapter.types";
import { detectPatterns } from "@/engines/analysis/patternDetector";
import { analyzeTextReferences } from "@/engines/dictionary/sentenceReferencePipeline";
import { persistSentenceDictionaryReferences } from "@/repositories/sentenceDictionaryReferenceRepository";
import type { DocumentType, TargetTone, TransformMode } from "@/types/document";

type PersistRewriteInput = {
  transformMode: TransformMode;
  documentType: DocumentType;
  targetTone: TargetTone;
  originalText: string;
  finalText: string;
  userAnswers: UserAnswerInput[];
  runId?: string;
  finalScore?: number;
  humanScore?: number;
  meaningScore?: number;
  validationStatus?: string;
};

type PersistHumanizeInput = {
  documentId?: string;
  transformMode: TransformMode;
  documentType: DocumentType;
  originalText: string;
  beforeText: string;
  afterText: string;
  passLevel: "SECOND" | "THIRD";
  humanScore?: number;
  meaningScore?: number;
  qualityScore?: number;
  validationStatus?: string;
};

function toJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value ?? null)) as Prisma.InputJsonValue;
}

function sentenceScores() {
  return {
    genericnessScore: 0,
    abstractionScore: 0,
    specificityDeficitScore: 0,
    evidenceDeficitScore: 0,
    humanVoiceAbsenceScore: 0,
    formulaicEndingScore: 0,
    exampleDeficitScore: 0,
    connectorRepetitionScore: 0,
    semanticThinnessScore: 0,
    redundancyScore: 0,
    overNeutralityScore: 0,
    toneMismatchScore: 0,
  };
}

function firstSentence(text: string) {
  return text
    .split(/\n{2,}|(?<=[.!?。！？다요죠까])\s+/)
    .map((item) => item.trim())
    .filter(Boolean)[0] ?? text.trim();
}

export async function persistRewriteDocument(input: PersistRewriteInput) {
  const sentenceText = firstSentence(input.originalText);
  const patterns = detectPatterns(input.originalText, { includeLiterary: input.transformMode === "LITERARY" });
  const aiPatternScore = patterns.length
    ? Math.round(patterns.reduce((sum, pattern) => sum + pattern.severity * 100, 0) / patterns.length)
    : 0;

  return prisma.$transaction(async (tx) => {
    const document = await tx.document.create({
      data: {
        title: input.transformMode === "LITERARY" ? "문학적 변환" : "사무적 변환",
        transformMode: input.transformMode,
        originalText: input.originalText,
        finalText: input.finalText,
        documentType: input.documentType,
        targetTone: input.targetTone,
        documentAiScore: input.finalScore,
        humanScore: input.humanScore,
        meaningScore: input.meaningScore,
        status: input.validationStatus === "PASS" ? "READY_TO_FINALIZE" : "PARTIALLY_REWRITTEN",
        sentences: {
          create: {
            paragraphIndex: 0,
            sentenceIndex: 0,
            originalText: sentenceText,
            rewrittenText: input.finalText,
            aiPatternScore,
            editNecessityScore: input.finalScore,
            status: "REWRITTEN",
            scores: { create: sentenceScores() },
            patterns: {
              create: patterns.slice(0, 20).map((pattern) => ({
                patternType: pattern.patternType,
                matchedText: pattern.matchedText,
                severity: pattern.severity,
                startOffset: pattern.startOffset,
                endOffset: pattern.endOffset,
              })),
            },
            userInputs: {
              create: input.userAnswers.map((answer) => ({
                answerText: answer.answer,
                inputType: answer.inputType,
              })),
            },
          },
        },
      },
      include: { sentences: true },
    });

    const sentence = document.sentences[0];
    if (sentence) {
      const originalReference = await analyzeTextReferences(input.originalText, input.transformMode);
      const finalReference = await analyzeTextReferences(input.finalText, input.transformMode);
      await persistSentenceDictionaryReferences({
        documentId: document.id,
        sentenceId: sentence.id,
        sourceText: input.originalText,
        transformMode: input.transformMode,
        reference: originalReference,
      });
      await persistSentenceDictionaryReferences({
        documentId: document.id,
        sentenceId: sentence.id,
        sourceText: input.finalText,
        transformMode: input.transformMode,
        reference: finalReference,
      });

      await tx.rewriteLog.create({
        data: {
          sentenceId: sentence.id,
          beforeText: input.originalText,
          afterText: input.finalText,
          rewriteReason: input.runId ? `Dual AI orchestration run ${input.runId}` : "Dual AI orchestration",
          meaningScore: input.meaningScore,
          userInputReflectionScore: input.humanScore,
          humanContributionScore: input.finalScore,
          validationStatus: input.validationStatus ?? "REVIEW",
        },
      });
    }

    if (input.transformMode === "LITERARY") {
      await tx.literaryRewriteLog.create({
        data: {
          documentId: document.id,
          originalText: input.originalText,
          rewrittenText: input.finalText,
          genre: input.documentType,
          appliedOperations: toJson({ runId: input.runId, userAnswers: input.userAnswers }),
          literaryHumanScore: input.humanScore,
          meaningPreservationScore: input.meaningScore,
          emotionalPreservationScore: input.humanScore,
          clicheRisk: null,
        },
      });
    }

    return { documentId: document.id, sentenceId: sentence?.id };
  });
}

export async function persistHumanizePass(input: PersistHumanizeInput) {
  if (!input.documentId) return null;
  const documentId = input.documentId;

  return prisma.$transaction(async (tx) => {
    const document = await tx.document.update({
      where: { id: documentId },
      data: {
        finalText: input.afterText,
        humanScore: input.humanScore,
        meaningScore: input.meaningScore,
        documentAiScore: input.qualityScore,
        status: input.validationStatus === "PASS" ? "READY_TO_FINALIZE" : "PARTIALLY_REWRITTEN",
      },
      include: { sentences: { orderBy: [{ paragraphIndex: "asc" }, { sentenceIndex: "asc" }] } },
    });

    const sentence = document.sentences[0];
    if (sentence) {
      const passReference = await analyzeTextReferences(input.afterText, input.transformMode);
      await persistSentenceDictionaryReferences({
        documentId: document.id,
        sentenceId: sentence.id,
        sourceText: input.afterText,
        transformMode: input.transformMode,
        reference: passReference,
      });

      await tx.sentence.update({
        where: { id: sentence.id },
        data: {
          rewrittenText: input.afterText,
          status: input.validationStatus === "PASS" ? "VALIDATED" : "REVIEW_REQUIRED",
        },
      });

      await tx.rewriteLog.create({
        data: {
          sentenceId: sentence.id,
          beforeText: input.beforeText,
          afterText: input.afterText,
          rewriteReason: input.passLevel === "THIRD" ? "3차 정밀 인간화" : "2차 인간화",
          meaningScore: input.meaningScore,
          userInputReflectionScore: input.humanScore,
          humanContributionScore: input.qualityScore,
          validationStatus: input.validationStatus ?? "REVIEW",
        },
      });
    }

    if (input.transformMode === "LITERARY") {
      await tx.literaryRewriteLog.create({
        data: {
          documentId,
          originalText: input.beforeText,
          rewrittenText: input.afterText,
          genre: input.documentType,
          appliedOperations: toJson({ passLevel: input.passLevel }),
          literaryHumanScore: input.humanScore,
          meaningPreservationScore: input.meaningScore,
          emotionalPreservationScore: input.humanScore,
          clicheRisk: null,
        },
      });
    }

    return { documentId: document.id, sentenceId: sentence?.id };
  });
}
