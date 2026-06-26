export function buildPromotionCandidate(input: {
  originalText: string;
  finalRewrite?: string;
  qualityGrade: string;
  consensusAction: string;
}) {
  return {
    originalText: input.originalText,
    finalRewrite: input.finalRewrite,
    qualityGrade: input.qualityGrade,
    consensusAction: input.consensusAction,
    approvedForTraining: false,
  };
}
