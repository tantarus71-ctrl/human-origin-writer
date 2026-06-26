import type { FailureLabel } from "./learningTypes";

export function suggestPromptImprovements(labels: FailureLabel[]) {
  return labels.map((label) => ({
    errorType: label.errorType,
    target: label.errorGroup === "OFFICE" ? "office_prompt" : "literary_prompt",
    suggestion: label.recommendedFix,
  }));
}
