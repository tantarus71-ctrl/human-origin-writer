import type { DocumentType, TransformMode } from "@/types/document";

export type LiteraryCompletionGenre =
  | "poetry"
  | "prose"
  | "essay"
  | "fiction"
  | "novel"
  | "short_story"
  | "memoir";

export type GenreFormatProfile = {
  genreKey: LiteraryCompletionGenre;
  transformMode: TransformMode;
  formatName: string;
  purpose: string;
  requiredStructures: string[];
  requiredTechniques: string[];
  avoidRules: string[];
  minLength?: number;
  maxLength?: number;
};

export type LengthPlan = {
  targetLength?: number;
  minLength?: number;
  maxLength?: number;
  mode: "none" | "around" | "minimum" | "maximum";
  instruction: string;
};

export type GenreCompletionPlan = {
  genreKey: LiteraryCompletionGenre;
  documentType: DocumentType;
  transformMode: TransformMode;
  profile: GenreFormatProfile;
  lengthPlan: LengthPlan;
  structurePlan: string[];
  techniquePlan: string[];
  promptContext: string;
};

export type CompletionScoreBreakdown = {
  structureScore: number;
  sentenceQualityScore: number;
  techniqueScore: number;
  aiPatternResidualScore: number;
  userReflectionScore: number;
  preservationScore: number;
  clicheRiskScore: number;
  totalScore: number;
  isComplete: boolean;
  gateStatus: "PASS" | "REFINE_REQUIRED";
  missingRequirements: string[];
  reasons: string[];
};

export type CompletionCheckInput = {
  transformMode: TransformMode;
  documentType: DocumentType;
  text: string;
  originalText?: string;
  userAnswerText?: string;
  targetLength?: number;
  lengthMode?: "around" | "minimum" | "maximum";
  preservationScore?: number;
  aiPatternScore?: number;
};
