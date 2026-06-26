import type { TextReferenceResult } from "@/engines/dictionary/dictionaryAdapter.types";
import type { BusinessPlanSummary } from "@/engines/office/businessPlanBuilder";
import type { QualityGateResult } from "@/engines/score/qualityGate";
import type { DocumentType, TargetTone, TransformMode } from "@/types/document";

export type OrchestratorMode = "cost_optimized" | "quality_first" | "literary_creation";
export type JudgeModel = "rule" | "chatgpt" | "gemini";
export type ConsensusAction = "PASS" | "ASK_USER" | "REWRITE" | "HUMAN_REVIEW";
export type ConflictLevel = "LOW" | "MEDIUM" | "HIGH";

export type UserAnswerInput = {
  inputType: string;
  answer: string;
};

export type RetrievedDatasetContext = {
  similarAiSentences: Array<{ id: string; text: string; score?: number }>;
  rewritePairs: Array<{ id: string; original: string; rewrite: string }>;
  questionTemplates: Array<{ id: string; inputType: string; questionText: string }>;
  failureCases: Array<{ id: string; failureType: string; badRewriteText?: string; description?: string }>;
  validationExamples: Array<{ id: string; meaningPreservationScore?: number; validationStatus?: string }>;
};

export type ModelJudgeResult = {
  model: JudgeModel;
  transformMode: TransformMode;
  score: number;
  problemTypes: string[];
  questions: Array<{
    inputType: string;
    questionText: string;
  }>;
  rewrite?: string;
  validation?: {
    meaningPreservationScore: number;
    userInputReflectionScore: number;
    unsupportedFactAdded: boolean;
    overclaimAdded: boolean;
  };
  confidence: number;
  notes?: string[];
  retrievedContextIds?: string[];
};

export type ConsensusResult = {
  finalScore: number;
  finalProblemTypes: string[];
  finalQuestions: Array<{
    inputType: string;
    questionText: string;
    source: "rule" | "chatgpt" | "gemini" | "both";
  }>;
  conflictLevel: ConflictLevel;
  confidence: number;
  action: ConsensusAction;
  reasoning: string[];
};

export type RewriteValidateResult = {
  chatgptRewrite: string;
  geminiValidation: {
    meaningPreservationScore: number;
    userInputReflectionScore: number;
    unsupportedFactAdded: boolean;
    overclaimAdded: boolean;
    missingUserInputs: string[];
    validationStatus: "PASS" | "REVIEW" | "FAIL";
  };
  consensus: {
    finalRewrite: string;
    finalScore: number;
    confidence: number;
    validationStatus: "PASS" | "REVIEW" | "FAIL";
    action: ConsensusAction;
  };
  datasetContextSummary?: {
    similarAiSentenceCount: number;
    rewritePairCount: number;
    questionTemplateCount: number;
    failureCaseCount: number;
    validationExampleCount: number;
    sampleContextIds: string[];
  };
  dictionaryReferenceSummary?: {
    detectedWords: string[];
    replacementHintCount: number;
    averageRiskScore: number;
    topRisks: string[];
  };
  genreTechniqueSummary?: unknown;
  literaryMasterFeatureSummary?: unknown;
  completionSummary?: {
    genreKey: string;
    formatName: string;
    totalScore: number;
    gateStatus: "PASS" | "REFINE_REQUIRED";
    isComplete: boolean;
    changed: boolean;
    missingRequirements: string[];
    reasons: string[];
    scores: {
      structureScore: number;
      sentenceQualityScore: number;
      techniqueScore: number;
      aiPatternResidualScore: number;
      userReflectionScore: number;
      preservationScore: number;
      clicheRiskScore: number;
    };
  };
  businessPlanSummary?: BusinessPlanSummary;
  qualityGate?: QualityGateResult;
  modelDiagnostics?: {
    repairAttempted?: boolean;
    selectedPass?: "FIRST" | "REPAIR";
    chatgpt: {
      called: boolean;
      score: number;
      confidence: number;
      usedFallback: boolean;
      notes: string[];
    };
    gemini: {
      called: boolean;
      score: number;
      confidence: number;
      usedFallback: boolean;
      notes: string[];
    };
  };
};

export type AnalyzeOrchestratorInput = {
  transformMode: TransformMode;
  documentType: DocumentType;
  targetTone: TargetTone;
  text: string;
  datasetVersion?: string;
  mode?: OrchestratorMode;
};

export type RewriteValidateInput = {
  transformMode: TransformMode;
  documentType: DocumentType;
  targetTone: TargetTone;
  originalText: string;
  userAnswers: UserAnswerInput[];
  targetLength?: number;
  lengthMode?: "around" | "minimum" | "maximum";
  datasetVersion?: string;
  mode?: OrchestratorMode;
  collaborationFeedback?: string[];
  dictionaryReference?: TextReferenceResult;
};

export type ModelAnalyzeInput = AnalyzeOrchestratorInput & {
  ruleResult: ModelJudgeResult;
  retrievedContext: RetrievedDatasetContext;
};

export type ModelRewriteInput = RewriteValidateInput & {
  retrievedContext: RetrievedDatasetContext;
};

export type ModelAdapter = {
  analyze(input: ModelAnalyzeInput): Promise<ModelJudgeResult>;
  rewrite(input: ModelRewriteInput): Promise<ModelJudgeResult>;
  validate?(input: ModelRewriteInput & { rewrite: string }): Promise<ModelJudgeResult>;
};
