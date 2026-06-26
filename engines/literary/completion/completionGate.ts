import type { CompletionCheckInput } from "./genreCompletionTypes";
import { buildGenreCompletionPlan } from "./genreStructurePlanner";
import { calculateCompletionScore } from "./completionScoreCalculator";

export function runCompletionGate(input: CompletionCheckInput) {
  const plan = buildGenreCompletionPlan(input);
  const score = calculateCompletionScore(input);
  return {
    plan,
    score,
    qualityGate: {
      label: score.isComplete ? "COMPLETION_100_STANDARD_PASS" : "COMPLETION_REFINEMENT_REQUIRED",
      description: score.isComplete
        ? "내부 100점 기준의 필수 체크리스트를 통과했습니다."
        : "내부 100점 기준에서 부족한 항목이 있어 자동 보정이 필요합니다.",
      missingRequirements: score.missingRequirements,
    },
  };
}
