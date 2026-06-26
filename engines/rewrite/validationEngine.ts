export function validateRewrite(originalText: string, rewrittenText: string) {
  const lengthRatio = rewrittenText.length / Math.max(originalText.length, 1);
  const meaningScore = lengthRatio < 0.5 || lengthRatio > 3.2 ? 72 : 90;
  const unsupportedFactAdded = /\d/.test(rewrittenText) && !/\d/.test(originalText);

  return {
    meaningScore,
    unsupportedFactAdded,
    overclaimAdded: /(항상|절대|완벽하게|모든)/.test(rewrittenText),
    validationStatus: meaningScore >= 85 ? "PASS" : "REVIEW_REQUIRED",
  } as const;
}
