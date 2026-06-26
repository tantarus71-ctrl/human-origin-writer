import type { HumanOriginDocument } from "./document";
import type { HumanOriginSentence, ProblemType, Question } from "./sentence";

export type AiDetectingRiskLevel = "LOW" | "MEDIUM" | "HIGH" | "RISK" | "CRITICAL";

export type DashboardScores = {
  aiDetectingScore: number;
  averageAiPatternScore: number;
  humanOriginScore: number;
  meaningPreservationScore: number | null;
  rewriteQualityScore: number | null;
  riskLevel: AiDetectingRiskLevel;
  formulaMetrics: {
    highRiskSentenceRatio: number;
    globalRepetitionScore: number;
    rhythmUniformityScore: number;
    styleShiftScore: number;
    citationNeedRatio: number;
  };
};

export type DashboardScoreDelta = {
  aiDetectingBefore: number;
  aiDetectingAfter: number;
  humanOriginBefore: number;
  humanOriginAfter: number;
  meaningPreservationScore: number;
  rewriteQualityScore: number;
};

export type AnalysisSummary = {
  totalSentences: number;
  highRiskSentences: number;
  requiredInputs: number;
  completedInputs: number;
};

export type AnalysisResult = {
  document: HumanOriginDocument;
  summary: AnalysisSummary;
  sentences: HumanOriginSentence[];
  dashboardScores?: DashboardScores;
};

export type ModelJudgeResult = {
  model: "chatgpt" | "gemini";
  aiPatternScore: number;
  problemTypes: ProblemType[];
  questions: Pick<Question, "inputType" | "questionText">[];
};

export type ConsensusResult = {
  finalAiPatternScore: number;
  finalProblemTypes: ProblemType[];
  finalQuestions: Array<Pick<Question, "inputType" | "questionText"> & {
    source: "chatgpt" | "gemini" | "both";
  }>;
  confidence: number;
  conflictLevel: "LOW" | "MEDIUM" | "HIGH";
  action: "PASS" | "ASK_USER" | "REWRITE" | "HUMAN_REVIEW";
};
