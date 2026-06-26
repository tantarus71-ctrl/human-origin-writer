export type RewriteMode = "minimal" | "balanced" | "strong";

export type RewriteResult = {
  sentenceId: string;
  originalText: string;
  rewrittenText: string;
  scores: {
    meaningScore: number;
    userInputReflectionScore: number;
    humanContributionScore: number;
  };
  validationStatus: "PASS" | "REVIEW_REQUIRED" | "FAIL";
  status: "REWRITTEN" | "REVIEW_REQUIRED";
};
