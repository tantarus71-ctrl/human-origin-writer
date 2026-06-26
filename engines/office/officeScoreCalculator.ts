import type { SentenceScore } from "@/types/sentence";
import { calculateAiPatternScore, calculateEditNecessityScore, calculateSentenceScores } from "@/engines/analysis/scoreCalculator";

export type OfficeHumanScores = {
  clarityScore: number;
  concretenessScore: number;
  evidenceScore: number;
  executionScore: number;
  toneFitScore: number;
  meaningPreservationScore: number;
  repetitionRemovalScore: number;
  officeHumanScore: number;
};

export function calculateOfficeSentenceScores(sentence: string, patternCount: number): SentenceScore {
  return calculateSentenceScores(sentence, patternCount);
}

export function calculateOfficeAiPatternScore(scores: SentenceScore) {
  return calculateAiPatternScore(scores);
}

export function calculateOfficeEditNecessityScore(scores: SentenceScore) {
  return calculateEditNecessityScore(scores);
}

export function calculateOfficeHumanScore(input: Partial<OfficeHumanScores>): OfficeHumanScores {
  const scores = {
    clarityScore: input.clarityScore ?? 70,
    concretenessScore: input.concretenessScore ?? 60,
    evidenceScore: input.evidenceScore ?? 55,
    executionScore: input.executionScore ?? 55,
    toneFitScore: input.toneFitScore ?? 72,
    meaningPreservationScore: input.meaningPreservationScore ?? 88,
    repetitionRemovalScore: input.repetitionRemovalScore ?? 70,
  };

  return {
    ...scores,
    officeHumanScore: Math.round(
      scores.clarityScore * 0.18 +
        scores.concretenessScore * 0.18 +
        scores.evidenceScore * 0.15 +
        scores.executionScore * 0.15 +
        scores.toneFitScore * 0.12 +
        scores.meaningPreservationScore * 0.12 +
        scores.repetitionRemovalScore * 0.1,
    ),
  };
}
