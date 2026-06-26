import type { TransformMode } from "@/types/document";

export type DictionarySource = "LOCAL" | "STANDARD" | "URIMALSAEM" | "BASIC";

export type DictionaryLookupResult = {
  word: string;
  source: DictionarySource;
  pos?: string;
  definition?: string;
  examples?: string[];
  isStandard?: boolean;
  raw?: unknown;
};

export type HumanOriginLexiconEntry = {
  word: string;
  category: string;
  aiPatternType?: string;
  humanizeStrategy: string;
  officeReplacements: string[];
  literaryReplacements: string[];
  riskScore: number;
};

export type DictionaryTokenReference = {
  word: string;
  label: string;
  riskScore: number;
  definition?: string;
  replacementHints: string[];
  humanizeStrategy?: string;
  startOffset: number;
  endOffset: number;
  source: DictionarySource | "HUMAN_ORIGIN_LEXICON";
};

export type SentenceReferenceResult = {
  sentence: string;
  transformMode: TransformMode;
  tokens: DictionaryTokenReference[];
  detectedWords: string[];
  replacementHints: string[];
  riskSummary: {
    averageRiskScore: number;
    topRisks: string[];
    riskLevel: "LOW" | "MEDIUM" | "HIGH";
  };
};

export type TextReferenceResult = {
  text: string;
  transformMode: TransformMode;
  sentences: SentenceReferenceResult[];
  detectedWords: string[];
  replacementHints: string[];
  riskSummary: {
    averageRiskScore: number;
    topRisks: string[];
    riskLevel: "LOW" | "MEDIUM" | "HIGH";
  };
  promptContext: string;
};

export type DictionaryAdapter = {
  source: DictionarySource;
  lookup(word: string): Promise<DictionaryLookupResult | null>;
};
