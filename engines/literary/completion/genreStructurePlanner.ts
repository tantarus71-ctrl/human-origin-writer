import { routeGenreFormat } from "./genreFormatRouter";
import type { GenreCompletionPlan } from "./genreCompletionTypes";
import { buildLengthPlan } from "./lengthPlanner";

export function buildGenreCompletionPlan(input: {
  transformMode: GenreCompletionPlan["transformMode"];
  documentType: GenreCompletionPlan["documentType"];
  targetLength?: number;
  lengthMode?: "around" | "minimum" | "maximum";
}): GenreCompletionPlan {
  const profile = routeGenreFormat(input);
  const lengthPlan = buildLengthPlan({
    targetLength: input.targetLength,
    lengthMode: input.lengthMode,
    fallbackMin: profile.minLength,
  });

  const promptContext = [
    `장르 완성도 기준: ${profile.formatName}`,
    `목적: ${profile.purpose}`,
    `길이 규칙: ${lengthPlan.instruction}`,
    `필수 구조: ${profile.requiredStructures.join(" / ")}`,
    `필수 기법: ${profile.requiredTechniques.join(" / ")}`,
    `피해야 할 요소: ${profile.avoidRules.join(" / ")}`,
    "최종 문장은 이 기준을 모두 통과해야 하며, 부족하면 장면, 사유, 인물, 감각, 여백을 보강한다.",
  ].join("\n");

  return {
    genreKey: profile.genreKey,
    documentType: input.documentType,
    transformMode: input.transformMode,
    profile,
    lengthPlan,
    structurePlan: profile.requiredStructures,
    techniquePlan: profile.requiredTechniques,
    promptContext,
  };
}
