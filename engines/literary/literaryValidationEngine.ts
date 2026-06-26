import type { LiteraryAnalysis } from "@/types/literary";

export function validateLiteraryRewrite(analysis: LiteraryAnalysis) {
  const clicheOk = analysis.scores.clicheRiskScore < 50;
  const sceneOk = analysis.scores.sceneScore >= 50;
  const subtextOk = analysis.scores.emotionalSubtextScore >= 50;

  return {
    emotionalPreservationScore: subtextOk ? 86 : 64,
    clicheRisk: analysis.scores.clicheRiskScore,
    validationStatus: clicheOk && sceneOk ? "PASS" : "REVIEW_REQUIRED",
  } as const;
}
