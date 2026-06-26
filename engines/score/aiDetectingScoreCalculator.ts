import type { DashboardScores, AiDetectingRiskLevel } from "@/types/analysis";
import type { HumanOriginSentence, ProblemType } from "@/types/sentence";

type AiDetectingFormulaInput = {
  averageAiPatternScore: number;
  highRiskSentenceRatio: number;
  globalRepetitionScore: number;
  rhythmUniformityScore: number;
  styleShiftScore: number;
  citationNeedRatio: number;
};

const evidenceProblemTypes = new Set<ProblemType>(["LACK_OF_EVIDENCE", "CITATION_REQUIRED"]);
const styleProblemTypes = new Set<ProblemType>(["TONE_MISMATCH", "STYLE_SHIFT", "OVER_NEUTRALITY"]);

export function clampScore(score: number) {
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getAiDetectingRiskLevel(score: number): AiDetectingRiskLevel {
  const normalized = clampScore(score);
  if (normalized <= 30) return "LOW";
  if (normalized <= 50) return "MEDIUM";
  if (normalized <= 70) return "HIGH";
  if (normalized <= 85) return "RISK";
  return "CRITICAL";
}

export function calculateAiDetectingScore(input: AiDetectingFormulaInput) {
  return clampScore(
    input.averageAiPatternScore * 0.45 +
      input.highRiskSentenceRatio * 0.2 +
      input.globalRepetitionScore * 0.1 +
      input.rhythmUniformityScore * 0.1 +
      input.styleShiftScore * 0.1 +
      input.citationNeedRatio * 0.05,
  );
}

export function calculateDashboardScores(
  sentences: HumanOriginSentence[],
  overrides: Partial<Pick<DashboardScores, "humanOriginScore" | "meaningPreservationScore" | "rewriteQualityScore">> = {},
): DashboardScores {
  const total = Math.max(sentences.length, 1);
  const averageAiPatternScore = clampScore(
    sentences.reduce((sum, sentence) => sum + sentence.aiPatternScore, 0) / total,
  );
  const highRiskSentenceRatio = clampScore(
    (sentences.filter((sentence) => sentence.aiPatternScore >= 70).length / total) * 100,
  );
  const detectedPatternCount = sentences.reduce((sum, sentence) => sum + sentence.patterns.length, 0);
  const globalRepetitionScore = clampScore(Math.min(100, detectedPatternCount * 8));
  const averageLength =
    sentences.reduce((sum, sentence) => sum + sentence.originalText.length, 0) / total;
  const lengthVariance =
    sentences.reduce((sum, sentence) => sum + Math.abs(sentence.originalText.length - averageLength), 0) / total;
  const rhythmUniformityScore = clampScore(Math.max(0, 100 - lengthVariance * 3));
  const styleShiftScore = clampScore(
    (sentences.filter((sentence) => sentence.problems.some((problem) => styleProblemTypes.has(problem))).length /
      total) *
      100,
  );
  const citationNeedRatio = clampScore(
    (sentences.filter((sentence) => sentence.problems.some((problem) => evidenceProblemTypes.has(problem))).length /
      total) *
      100,
  );

  const aiDetectingScore = calculateAiDetectingScore({
    averageAiPatternScore,
    highRiskSentenceRatio,
    globalRepetitionScore,
    rhythmUniformityScore,
    styleShiftScore,
    citationNeedRatio,
  });

  return {
    aiDetectingScore,
    averageAiPatternScore,
    humanOriginScore: clampScore(overrides.humanOriginScore ?? 100 - aiDetectingScore),
    meaningPreservationScore:
      overrides.meaningPreservationScore === undefined ? null : clampScore(overrides.meaningPreservationScore ?? 0),
    rewriteQualityScore:
      overrides.rewriteQualityScore === undefined ? null : clampScore(overrides.rewriteQualityScore ?? 0),
    riskLevel: getAiDetectingRiskLevel(aiDetectingScore),
    formulaMetrics: {
      highRiskSentenceRatio,
      globalRepetitionScore,
      rhythmUniformityScore,
      styleShiftScore,
      citationNeedRatio,
    },
  };
}

export function calculateAfterRewriteAiDetectingScore(beforeScore: number, humanOriginScore: number) {
  return clampScore(beforeScore - Math.max(18, humanOriginScore * 0.52));
}
