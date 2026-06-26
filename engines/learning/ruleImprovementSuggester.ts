import type { FailureLabel } from "./learningTypes";

export function suggestRuleImprovements(labels: FailureLabel[]) {
  return labels.map((label) => ({
    errorType: label.errorType,
    targetRuleGroup: label.errorGroup,
    candidateRule: `${label.errorType}: ${label.explanation}`,
  }));
}
