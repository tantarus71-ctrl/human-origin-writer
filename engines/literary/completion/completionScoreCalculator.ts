import { detectPatterns } from "@/engines/analysis/patternDetector";
import type { CompletionCheckInput, CompletionScoreBreakdown, GenreCompletionPlan } from "./genreCompletionTypes";
import { buildGenreCompletionPlan } from "./genreStructurePlanner";
import { countKoreanChars, scoreLengthFit } from "./lengthPlanner";

const sensoryMarkers = ["빛", "소리", "냄새", "손", "발", "창", "문", "거리", "컵", "의자", "바람", "밤", "하늘", "숨"];
const clicheMarkers = ["깊은 외로움", "중요한 역할", "마음 깊이", "아름다운 추억", "잊을 수 없는", "희망을 품고"];
const directEmotionMarkers = ["외로움", "그리움", "슬픔", "불안", "행복", "분노", "사랑"];

function clamp(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function countMatches(text: string, markers: string[]) {
  return markers.reduce((count, marker) => count + (text.includes(marker) ? 1 : 0), 0);
}

function scoreStructure(text: string, plan: GenreCompletionPlan) {
  const lineCount = text.split(/\n+/).filter((line) => line.trim()).length;
  const paragraphCount = text.split(/\n{2,}/).filter((line) => line.trim()).length;
  const lengthScore = scoreLengthFit(text, plan.lengthPlan);
  let genreScore = 65;

  if (plan.genreKey === "poetry") genreScore += lineCount >= 4 ? 20 : 5;
  if (plan.genreKey === "fiction" || plan.genreKey === "novel" || plan.genreKey === "short_story") {
    genreScore += /[“”"]|말했다|물었다|돌아|걸|보았다|잡/.test(text) ? 15 : 0;
    genreScore += paragraphCount >= 2 || countKoreanChars(text) > 350 ? 10 : 0;
  }
  if (plan.genreKey === "essay" || plan.genreKey === "memoir" || plan.genreKey === "prose") {
    genreScore += /나는|내가|그때|문득|지금|돌아보/.test(text) ? 12 : 0;
    genreScore += paragraphCount >= 2 || /그러나|그래도|다만|그런데/.test(text) ? 8 : 0;
  }

  return clamp((genreScore * 0.65) + (lengthScore * 0.35));
}

function scoreSentenceQuality(text: string) {
  const sentences = text.split(/[.!?。]\s*|\n+/).map((item) => item.trim()).filter(Boolean);
  if (!sentences.length) return 30;
  const lengths = sentences.map(countKoreanChars);
  const avg = lengths.reduce((sum, item) => sum + item, 0) / lengths.length;
  const variance = lengths.reduce((sum, item) => sum + Math.abs(item - avg), 0) / lengths.length;
  const rhythmScore = clamp(70 + Math.min(20, variance));
  const sensoryScore = clamp(55 + countMatches(text, sensoryMarkers) * 8);
  return clamp((rhythmScore + sensoryScore) / 2);
}

function scoreTechnique(text: string, plan: GenreCompletionPlan) {
  const sensory = countMatches(text, sensoryMarkers);
  const hasTransition = /그러나|그래도|다만|문득|그때|지금|결국|하지만/.test(text);
  const directEmotionPenalty = countMatches(text, directEmotionMarkers) * 5;
  const genreBonus =
    plan.genreKey === "poetry"
      ? (text.includes("\n") ? 15 : 0)
      : plan.genreKey === "fiction" || plan.genreKey === "novel" || plan.genreKey === "short_story"
        ? (/[“”"]|말했다|물었다|몸|손|문/.test(text) ? 15 : 0)
        : (hasTransition ? 14 : 0);
  return clamp(62 + sensory * 7 + genreBonus - directEmotionPenalty);
}

function scoreUserReflection(text: string, userAnswerText?: string) {
  const answers = (userAnswerText ?? "").split(/\s+/).map((item) => item.trim()).filter((item) => item.length >= 2);
  if (!answers.length) return 78;
  const matched = answers.filter((word) => text.includes(word)).length;
  return clamp(68 + (matched / answers.length) * 32);
}

function calculateClicheRisk(text: string) {
  return clamp(countMatches(text, clicheMarkers) * 18 + countMatches(text, directEmotionMarkers) * 4);
}

export function calculateCompletionScore(input: CompletionCheckInput): CompletionScoreBreakdown {
  const plan = buildGenreCompletionPlan(input);
  const patterns = detectPatterns(input.text, { includeLiterary: true });
  const structureScore = scoreStructure(input.text, plan);
  const sentenceQualityScore = scoreSentenceQuality(input.text);
  const techniqueScore = scoreTechnique(input.text, plan);
  const aiPatternResidualScore = input.aiPatternScore ?? clamp(patterns.length * 12 + countMatches(input.text, clicheMarkers) * 10);
  const userReflectionScore = scoreUserReflection(input.text, input.userAnswerText);
  const preservationScore = input.preservationScore ?? (input.originalText && input.text ? 88 : 85);
  const clicheRiskScore = calculateClicheRisk(input.text);

  const missingRequirements: string[] = [];
  if (structureScore < 85) missingRequirements.push("장르 구조와 목표 글자수 충족도가 부족합니다.");
  if (sentenceQualityScore < 85) missingRequirements.push("문장 호흡, 감각, 장면 밀도를 더 보강해야 합니다.");
  if (techniqueScore < 85) missingRequirements.push("장르별 필수 기법이 충분히 드러나지 않습니다.");
  if (aiPatternResidualScore > 30) missingRequirements.push("추상어, 상투 표현, 직접 감정 설명이 남아 있습니다.");
  if (userReflectionScore < 75) missingRequirements.push("사용자 입력이나 원문의 정서가 더 반영되어야 합니다.");
  if (preservationScore < 85) missingRequirements.push("원문 의미 보존 검토가 필요합니다.");
  if (clicheRiskScore > 40) missingRequirements.push("진부한 표현 위험이 높습니다.");

  const totalScore = clamp(
    structureScore * 0.16
    + sentenceQualityScore * 0.16
    + techniqueScore * 0.18
    + (100 - aiPatternResidualScore) * 0.14
    + userReflectionScore * 0.14
    + preservationScore * 0.14
    + (100 - clicheRiskScore) * 0.08,
  );
  const isComplete =
    structureScore >= 85
    && sentenceQualityScore >= 85
    && techniqueScore >= 85
    && aiPatternResidualScore <= 30
    && userReflectionScore >= 75
    && preservationScore >= 85
    && clicheRiskScore <= 40;

  const reasons = [
    `구조 ${structureScore}/100, 문장 품질 ${sentenceQualityScore}/100, 장르 기법 ${techniqueScore}/100입니다.`,
    `AI 문장 패턴 잔류 위험 ${aiPatternResidualScore}/100, 상투 표현 위험 ${clicheRiskScore}/100입니다.`,
    `사용자/원문 반영 ${userReflectionScore}/100, 의미 보존 ${preservationScore}/100입니다.`,
  ];

  return {
    structureScore,
    sentenceQualityScore,
    techniqueScore,
    aiPatternResidualScore,
    userReflectionScore,
    preservationScore,
    clicheRiskScore,
    totalScore,
    isComplete,
    gateStatus: isComplete ? "PASS" : "REFINE_REQUIRED",
    missingRequirements,
    reasons,
  };
}
