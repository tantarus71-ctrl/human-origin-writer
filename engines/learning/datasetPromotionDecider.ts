import type { FailureLabel, LearningScores, UserAction } from "./learningTypes";

export function qualityGradeFromScores(input: {
  scores: LearningScores;
  validationStatus?: string;
  failureLabels: FailureLabel[];
}) {
  if (input.validationStatus === "FAIL" || input.failureLabels.some((label) => label.severity >= 0.9)) return "FAILURE";
  const meaning = input.scores.meaningPreservationScore ?? 0;
  const human = input.scores.humanOriginAfter ?? 0;
  const completion = input.scores.genreCompletionScore ?? 85;
  const quality = input.scores.rewriteQualityScore ?? 0;
  if (meaning >= 95 && human >= 92 && completion >= 92 && quality >= 95) return "A";
  if (meaning >= 90 && human >= 85 && completion >= 85 && quality >= 90) return "B";
  if (meaning >= 85 && human >= 75 && quality >= 80) return "B";
  return input.failureLabels.length ? "FAILURE" : "C";
}

export function decideDatasetPromotion(input: {
  userAction: UserAction;
  scores: LearningScores;
  validationStatus?: string;
  failureLabels: FailureLabel[];
}) {
  const qualityGrade = qualityGradeFromScores(input);
  const acceptedAction = input.userAction === "DOWNLOADED" || input.userAction === "APPROVED" || input.userAction === "COPIED";
  if (
    acceptedAction
    && (input.scores.meaningPreservationScore ?? 0) >= 95
    && (input.scores.humanOriginAfter ?? 0) >= 92
    && (input.scores.genreCompletionScore ?? 85) >= 92
    && (input.scores.rewriteQualityScore ?? 0) >= 95
    && input.validationStatus === "PASS"
  ) {
    return { candidateType: "GOOD_REWRITE_PAIR", qualityGrade: "A", approvedForReview: true };
  }
  if (
    input.userAction === "REWRITE_REQUESTED"
    || input.userAction === "REJECTED"
    || input.validationStatus === "FAIL"
    || (input.scores.meaningPreservationScore ?? 100) < 85
    || (input.scores.rewriteQualityScore ?? 100) < 90
    || input.failureLabels.length > 0
  ) {
    return { candidateType: "FAILURE_CASE", qualityGrade, approvedForReview: true };
  }
  return { candidateType: "NEUTRAL_LOG", qualityGrade, approvedForReview: false };
}
