import type { TransformMode } from "@/types/document";
import type { DetectedPattern } from "@/types/sentence";
import { detectPatterns } from "@/engines/analysis/patternDetector";
import { extractHumanStyleFeatures } from "@/engines/humanize/humanStyleFeatureExtractor";
import { calculateHumanStyleScores } from "@/engines/humanize/humanStyleScoreCalculator";
import { calculateAiDetectingScore, clampScore, getAiDetectingRiskLevel } from "./aiDetectingScoreCalculator";

const patternLabels: Record<string, string> = {
  GENERIC_EXPRESSION: "일반적 표현",
  ABSTRACT_PHRASE: "추상어",
  FORMULAIC_ENDING: "공식적 종결",
  LACK_OF_EVIDENCE: "근거 부족",
  CLAIM_PATTERN: "강한 주장",
  DIRECT_EMOTION_DECLARATION: "감정 직접 설명",
  CLICHE_EXPRESSION: "상투 표현",
  CLICHE_METAPHOR: "상투 비유",
  OVERLY_PRETTY_SENTENCE: "과장된 미문",
  TRANSLATIONESE: "번역투",
  REPETITIVE_CONNECTOR: "반복 접속어",
  RHYTHM_UNIFORMITY: "균일한 문장 리듬",
};

export type ScoreExplanation = {
  aiScore: number;
  humanScore: number;
  rewriteQualityScore: number;
  riskLevel: ReturnType<typeof getAiDetectingRiskLevel>;
  patterns: DetectedPattern[];
  aiReasons: string[];
  humanReasons: string[];
  rewriteReasons: string[];
};

function sentenceLengths(text: string) {
  return text.split(/(?<=[.!?。]|다\.|요\.)\s+/).map((item) => item.trim()).filter(Boolean).map((item) => item.length);
}

function rhythmUniformityScore(text: string) {
  const lengths = sentenceLengths(text);
  if (lengths.length < 3) return 24;
  const average = lengths.reduce((sum, length) => sum + length, 0) / lengths.length;
  const variance = lengths.reduce((sum, length) => sum + Math.abs(length - average), 0) / lengths.length;
  return clampScore(Math.max(0, 85 - variance * 5));
}

function repetitionScore(text: string, patterns: DetectedPattern[]) {
  const words = text.match(/[가-힣A-Za-z0-9]{2,}/g) ?? [];
  const repeated = words.length - new Set(words).size;
  return clampScore(patterns.length * 7 + repeated * 3);
}

function patternAverage(patterns: DetectedPattern[]) {
  if (!patterns.length) return 8;
  return clampScore(patterns.reduce((sum, pattern) => sum + pattern.severity * 100, 0) / patterns.length);
}

function topPatternReasons(patterns: DetectedPattern[]) {
  return [...patterns]
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 4)
    .map((pattern) => `${patternLabels[pattern.patternType] ?? pattern.patternType}: "${pattern.matchedText}"`);
}

export function explainScores(input: {
  text: string;
  transformMode: TransformMode;
  userAnswerText?: string;
  meaningPreservationScore?: number | null;
}) : ScoreExplanation {
  const text = input.text.trim();
  const patterns = detectPatterns(text, { includeLiterary: input.transformMode === "LITERARY" });
  const averageAiPatternScore = patternAverage(patterns);
  const highRiskSentenceRatio = patterns.some((pattern) => pattern.severity >= 0.75) ? 100 : patterns.length ? 45 : 0;
  const globalRepetitionScore = repetitionScore(text, patterns);
  const rhythmScore = rhythmUniformityScore(text);
  const styleShiftScore = patterns.some((pattern) =>
    ["TRANSLATIONESE", "FORMULAIC_ENDING", "OVERLY_PRETTY_SENTENCE"].includes(pattern.patternType),
  ) ? 62 : 12;
  const citationNeedRatio = patterns.some((pattern) =>
    ["LACK_OF_EVIDENCE", "CLAIM_PATTERN"].includes(pattern.patternType),
  ) ? 72 : 8;
  const aiScore = calculateAiDetectingScore({
    averageAiPatternScore,
    highRiskSentenceRatio,
    globalRepetitionScore,
    rhythmUniformityScore: rhythmScore,
    styleShiftScore,
    citationNeedRatio,
  });

  const features = extractHumanStyleFeatures({
    text,
    transformMode: input.transformMode,
    userAnswerText: input.userAnswerText,
  });
  const humanStyle = calculateHumanStyleScores(features, input.transformMode);
  const humanScore = clampScore(
    humanStyle.selectedHumanStyleScore * 0.72
    + Math.max(0, 100 - aiScore) * 0.18
    + (input.meaningPreservationScore ?? 88) * 0.1,
  );
  const rewriteQualityScore = clampScore(
    humanScore * 0.45
    + (input.meaningPreservationScore ?? 88) * 0.35
    + Math.max(0, 100 - aiScore) * 0.2,
  );

  const aiReasons = topPatternReasons(patterns);
  if (rhythmScore >= 65) aiReasons.push("문장 길이와 리듬이 비교적 균일합니다.");
  if (!aiReasons.length) aiReasons.push("강한 AI 문장 패턴은 적게 감지되었습니다.");

  const humanReasons = [
    features.scene >= 60 || features.concreteness >= 60 ? "구체 장면이나 대상이 비교적 살아 있습니다." : "구체 장면과 대상 정보가 더 필요합니다.",
    features.rhythm >= 60 ? "문장 호흡이 비교적 자연스럽습니다." : "문장 호흡이 단조롭게 느껴질 수 있습니다.",
    features.emotionalSubtext >= 55 || features.authorJudgment >= 55 ? "직접 설명보다 정서/판단의 결이 일부 반영되었습니다." : "사용자 경험, 판단, 정서의 근거가 아직 약합니다.",
  ];

  const rewriteReasons = [
    `의미 보존 ${clampScore(input.meaningPreservationScore ?? 88)}점이 반영되었습니다.`,
    `Human-Origin ${humanScore}점과 AI 패턴 감소분을 함께 계산했습니다.`,
  ];

  return {
    aiScore,
    humanScore,
    rewriteQualityScore,
    riskLevel: getAiDetectingRiskLevel(aiScore),
    patterns,
    aiReasons,
    humanReasons,
    rewriteReasons,
  };
}
