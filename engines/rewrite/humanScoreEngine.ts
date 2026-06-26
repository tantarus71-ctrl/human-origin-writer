import type { HumanOriginSentence } from "@/types/sentence";

export function calculateHumanContribution(sentence: HumanOriginSentence) {
  const answerLength = sentence.userInputs.reduce((sum, input) => sum + input.answerText.length, 0);
  return Math.min(96, Math.max(20, Math.round(answerLength / 2)));
}
