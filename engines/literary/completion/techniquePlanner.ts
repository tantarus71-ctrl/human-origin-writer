import { buildGenreCompletionPlan } from "./genreStructurePlanner";
import type { CompletionCheckInput } from "./genreCompletionTypes";

export function buildCompletionPrompt(input: Omit<CompletionCheckInput, "text"> & { originalText: string }) {
  if (input.transformMode !== "LITERARY") return "";
  const plan = buildGenreCompletionPlan(input);
  return [
    "Human-Origin 장르 완성도 게이트를 적용한다.",
    "이 기준은 품질 개선용이며, 탐지 회피 목적이 아니다.",
    plan.promptContext,
    "초안 생성 후 스스로 점검하라: 구조, 문장 품질, 장르 기법, 의미 보존, 사용자 반영, 상투성 위험.",
    "기준 미달 요소가 있으면 같은 의미 안에서 보강한 뒤 최종 rewrite만 반환하라.",
  ].join("\n");
}
