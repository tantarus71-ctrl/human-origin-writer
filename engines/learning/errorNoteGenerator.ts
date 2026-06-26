import type { FailureLabel } from "./learningTypes";

export function createErrorNotes(labels: FailureLabel[], badText?: string, correctedText?: string) {
  return labels.map((label) => ({
    ...label,
    badText,
    correctedText,
    status: "OPEN",
  }));
}
