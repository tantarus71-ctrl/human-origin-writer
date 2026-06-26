import type { TransformMode } from "@/types/document";

export type UserAction =
  | "GENERATED"
  | "APPROVED"
  | "EDITED"
  | "REJECTED"
  | "COPIED"
  | "DOWNLOADED"
  | "REWRITE_REQUESTED";

export type LearningScores = {
  aiDetectingBefore?: number;
  aiDetectingAfter?: number;
  humanOriginBefore?: number;
  humanOriginAfter?: number;
  genreCompletionScore?: number;
  meaningPreservationScore?: number;
  rewriteQualityScore?: number;
  clicheRiskScore?: number;
};

export type FailureLabel = {
  errorType: string;
  errorGroup: "COMMON" | "OFFICE" | "LITERARY" | "POETRY" | "PROSE" | "ESSAY" | "FICTION" | "MEMOIR";
  severity: number;
  detectedBy: "RULE" | "JUDGE" | "USER" | "SCORE";
  explanation: string;
  recommendedFix: string;
};

export type TransformationLearningInput = {
  documentId?: string;
  sentenceId?: string;
  runId?: string;
  transformMode: TransformMode;
  genre?: string;
  originalText: string;
  firstRewrite?: string;
  secondRewrite?: string;
  finalText?: string;
  userAnswers?: unknown;
  ruleResult?: unknown;
  modelResult?: unknown;
  validation?: {
    validationStatus?: string;
    meaningPreservationScore?: number;
    userInputReflectionScore?: number;
    unsupportedFactAdded?: boolean;
    overclaimAdded?: boolean;
  };
  consensusResult?: {
    action?: string;
    finalScore?: number;
  } | Record<string, unknown>;
  completionSummary?: {
    totalScore?: number;
    scores?: {
      clicheRiskScore?: number;
      aiPatternResidualScore?: number;
      userReflectionScore?: number;
      preservationScore?: number;
    };
  };
  scores: LearningScores;
  userAction?: UserAction;
};
