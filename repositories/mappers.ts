import type { AnalysisSummary } from "@/types/analysis";
import type { HumanOriginDocument } from "@/types/document";
import type { HumanOriginSentence, InputType, ProblemType, SentenceStatus } from "@/types/sentence";

type PrismaDocumentWithAnalysis = {
  id: string;
  userId: string | null;
  title: string | null;
  transformMode: string;
  originalText: string;
  finalText: string | null;
  documentType: string;
  targetTone: string;
  documentAiScore: number | null;
  humanScore: number | null;
  meaningScore: number | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  sentences: PrismaSentenceWithDetails[];
};

type PrismaSentenceWithDetails = {
  id: string;
  documentId: string;
  paragraphIndex: number;
  sentenceIndex: number;
  originalText: string;
  rewrittenText: string | null;
  aiPatternScore: number | null;
  editNecessityScore: number | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  scores: {
    genericnessScore: number;
    abstractionScore: number;
    specificityDeficitScore: number;
    evidenceDeficitScore: number;
    humanVoiceAbsenceScore: number;
    formulaicEndingScore: number;
    exampleDeficitScore: number;
    connectorRepetitionScore: number;
    semanticThinnessScore: number;
    redundancyScore: number;
    overNeutralityScore: number;
    toneMismatchScore: number;
  } | null;
  patterns: Array<{
    id: string;
    patternType: string;
    matchedText: string;
    severity: number;
    startOffset: number | null;
    endOffset: number | null;
  }>;
  problems: Array<{
    problemType: string;
  }>;
  questions: Array<{
    id: string;
    questionText: string;
    inputType: string;
    isRequired: boolean;
  }>;
  userInputs: Array<{
    id: string;
    sentenceId: string;
    questionId: string | null;
    answerText: string;
    inputType: string;
    createdAt: Date;
  }>;
};

export function mapDocument(row: Omit<PrismaDocumentWithAnalysis, "sentences">): HumanOriginDocument {
  return {
    id: row.id,
    title: row.title ?? undefined,
    transformMode: row.transformMode as HumanOriginDocument["transformMode"],
    originalText: row.originalText,
    finalText: row.finalText ?? undefined,
    documentType: row.documentType as HumanOriginDocument["documentType"],
    targetTone: row.targetTone as HumanOriginDocument["targetTone"],
    documentAiScore: row.documentAiScore ?? undefined,
    humanScore: row.humanScore ?? undefined,
    meaningScore: row.meaningScore ?? undefined,
    status: row.status as HumanOriginDocument["status"],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapSentence(row: PrismaSentenceWithDetails): HumanOriginSentence {
  return {
    id: row.id,
    documentId: row.documentId,
    paragraphIndex: row.paragraphIndex,
    sentenceIndex: row.sentenceIndex,
    originalText: row.originalText,
    rewrittenText: row.rewrittenText ?? undefined,
    aiPatternScore: row.aiPatternScore ?? 0,
    editNecessityScore: row.editNecessityScore ?? 0,
    status: row.status as SentenceStatus,
    scores: row.scores ?? {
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
    },
    patterns: row.patterns.map((pattern) => {
      const fallbackStart = row.originalText.indexOf(pattern.matchedText);
      const startOffset = pattern.startOffset ?? Math.max(0, fallbackStart);
      return {
        id: pattern.id,
        patternType: pattern.patternType,
        matchedText: pattern.matchedText,
        severity: pattern.severity,
        startOffset,
        endOffset: pattern.endOffset ?? startOffset + pattern.matchedText.length,
      };
    }),
    problems: row.problems.map((problem) => problem.problemType as ProblemType),
    questions: row.questions.map((question) => ({
      id: question.id,
      questionText: question.questionText,
      inputType: question.inputType as InputType,
      isRequired: question.isRequired,
    })),
    userInputs: row.userInputs.map((input) => ({
      id: input.id,
      sentenceId: input.sentenceId,
      questionId: input.questionId ?? undefined,
      answerText: input.answerText,
      inputType: input.inputType as InputType,
      createdAt: input.createdAt.toISOString(),
    })),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function summarizeSentences(sentences: HumanOriginSentence[]): AnalysisSummary {
  const requiredQuestions = sentences.flatMap((sentence) => sentence.questions.filter((question) => question.isRequired));
  const answeredQuestionIds = new Set(sentences.flatMap((sentence) => sentence.userInputs.map((input) => input.questionId)));

  return {
    totalSentences: sentences.length,
    highRiskSentences: sentences.filter((sentence) => sentence.aiPatternScore >= 70).length,
    requiredInputs: requiredQuestions.length,
    completedInputs: requiredQuestions.filter((question) => answeredQuestionIds.has(question.id)).length,
  };
}

export function mapAnalysis(row: PrismaDocumentWithAnalysis) {
  const document = mapDocument(row);
  const sentences = row.sentences.map(mapSentence);

  return {
    document,
    summary: summarizeSentences(sentences),
    sentences,
  };
}
