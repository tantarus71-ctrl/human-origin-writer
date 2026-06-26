import type { TransformMode } from "@/types/document";
import { clampScore } from "./aiDetectingScoreCalculator";

export type QualityGateInput = {
  transformMode: TransformMode;
  text: string;
  targetLength?: number;
  meaningPreservationScore: number;
  userInputReflectionScore: number;
  aiDetectingScore: number;
  humanOriginScore: number;
  genreCompletionScore?: number;
  koreanNaturalnessScore?: number;
  specificityScore?: number;
  unsupportedFactAdded?: boolean;
  overclaimAdded?: boolean;
  hasUserInput?: boolean;
  userInputReflected?: boolean;
};

export type QualityGateResult = {
  meaningGateCap: number;
  lengthCap: number;
  finalCap: number;
  rewriteQualityScore: number;
  humanOriginScore: number;
  canReachHundredBand: boolean;
  targetLengthInRange: boolean;
  targetLengthRatio: number | null;
  reasons: string[];
  blockers: string[];
};

function meaningGateCap(input: QualityGateInput) {
  if (input.unsupportedFactAdded) return 68;
  if (input.overclaimAdded) return 72;
  if (input.meaningPreservationScore >= 95) return 100;
  if (input.meaningPreservationScore >= 90) return 94;
  if (input.meaningPreservationScore >= 85) return 88;
  if (input.meaningPreservationScore >= 70) return 78;
  return 65;
}

function lengthGate(input: QualityGateInput) {
  if (!input.targetLength) {
    return { cap: 100, inRange: true, ratio: null };
  }

  const ratio = input.text.length / input.targetLength;
  if (ratio >= 0.9 && ratio <= 1.1) {
    return { cap: 100, inRange: true, ratio };
  }
  if (ratio < 0.8 || ratio > 1.2) {
    return { cap: 75, inRange: false, ratio };
  }
  return { cap: 85, inRange: false, ratio };
}

function naturalnessFallback(input: QualityGateInput) {
  if (typeof input.koreanNaturalnessScore === "number") return input.koreanNaturalnessScore;
  return input.transformMode === "LITERARY"
    ? clampScore(input.humanOriginScore * 0.65 + Math.max(0, 100 - input.aiDetectingScore) * 0.35)
    : clampScore(input.humanOriginScore * 0.55 + input.userInputReflectionScore * 0.25 + Math.max(0, 100 - input.aiDetectingScore) * 0.2);
}

function specificityFallback(input: QualityGateInput) {
  if (typeof input.specificityScore === "number") return input.specificityScore;
  return input.transformMode === "OFFICE"
    ? clampScore(input.userInputReflectionScore * 0.5 + input.humanOriginScore * 0.3 + Math.max(0, 100 - input.aiDetectingScore) * 0.2)
    : clampScore(input.humanOriginScore * 0.55 + (input.genreCompletionScore ?? 82) * 0.3 + Math.max(0, 100 - input.aiDetectingScore) * 0.15);
}

export function applyQualityGate(input: QualityGateInput): QualityGateResult {
  const meaningCap = meaningGateCap(input);
  const length = lengthGate(input);
  const genreCompletionScore = clampScore(input.genreCompletionScore ?? 82);
  const koreanNaturalnessScore = naturalnessFallback(input);
  const specificityScore = specificityFallback(input);
  const baseRewriteQuality = clampScore(
    input.meaningPreservationScore * 0.35
      + input.userInputReflectionScore * 0.2
      + genreCompletionScore * 0.2
      + koreanNaturalnessScore * 0.15
      + specificityScore * 0.1,
  );
  const finalCap = Math.min(meaningCap, length.cap);
  const gatedRewriteQuality = clampScore(Math.min(baseRewriteQuality, finalCap));
  const gatedHumanOrigin = clampScore(Math.min(input.humanOriginScore, finalCap));

  const blockers: string[] = [];
  if (input.meaningPreservationScore < 95) blockers.push("원문 의미 보존 점수가 95점 미만입니다.");
  if (input.unsupportedFactAdded) blockers.push("원문에 없는 사실이 추가된 것으로 검출되었습니다.");
  if (input.overclaimAdded) blockers.push("과장된 효과나 단정 표현이 검출되었습니다.");
  if (input.aiDetectingScore > 8) blockers.push("AI 문장 패턴 의심도가 8점을 초과했습니다.");
  if (gatedHumanOrigin < 92) blockers.push("Human-Origin 점수가 92점 미만입니다.");
  if (genreCompletionScore < 92) blockers.push("장르 완성도 점수가 92점 미만입니다.");
  if (gatedRewriteQuality < 92) blockers.push("재작성 품질 점수가 92점 미만입니다.");
  if (!length.inRange) blockers.push("목표 글자수 90~110% 범위를 벗어났습니다.");
  if (input.hasUserInput && !input.userInputReflected) blockers.push("사용자 입력의 핵심 내용이 충분히 반영되지 않았습니다.");

  const canReachHundredBand = blockers.length === 0;
  const reasons = [
    `의미 보존 게이트 상한은 ${meaningCap}점입니다.`,
    input.targetLength
      ? `목표 글자수 기준은 ${length.inRange ? "충족" : "미충족"}입니다.`
      : "목표 글자수 제한이 없어 길이 감점은 적용하지 않았습니다.",
    `품질 점수는 의미 보존, 사용자 입력, 장르 완성도, 한국어 자연스러움, 구체성을 가중 계산했습니다.`,
    canReachHundredBand
      ? "100점 후보 조건을 모두 통과했습니다."
      : `100점 후보 차단 조건 ${blockers.length}개가 남아 있습니다.`,
  ];

  return {
    meaningGateCap: meaningCap,
    lengthCap: length.cap,
    finalCap,
    rewriteQualityScore: gatedRewriteQuality,
    humanOriginScore: gatedHumanOrigin,
    canReachHundredBand,
    targetLengthInRange: length.inRange,
    targetLengthRatio: length.ratio,
    reasons,
    blockers,
  };
}
