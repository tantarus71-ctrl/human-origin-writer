import type { TransformMode } from "@/types/document";
import type { TextReferenceResult } from "./dictionaryAdapter.types";
import { riskLevel, splitKoreanSentences, uniqueStrings } from "./dictionaryNormalizer";
import { analyzeSentenceReferences } from "./lexicalRiskAnalyzer";

function buildPromptContext(result: Omit<TextReferenceResult, "promptContext">) {
  if (!result.detectedWords.length) {
    return "한국어 참조: 특별히 높은 위험 어휘는 발견되지 않았습니다. 원문 의미를 유지하며 자연스러운 한국어로 다듬으세요.";
  }

  const modeRule = result.transformMode === "OFFICE"
    ? "사무형 규칙: 추상어는 실제 업무 결과로, 일반론은 구체 업무 장면으로, 과장 표현은 검증 가능한 변화로 낮추세요."
    : "문학형 규칙: 감정 단어를 반복하지 말고 장면, 사물, 행동, 감각으로 옮기세요.";

  const lines = result.sentences.flatMap((sentence, index) =>
    sentence.tokens.slice(0, 5).map((token) =>
      `${index + 1}번 문장 "${token.word}"(${token.label}, 위험 ${Math.round(token.riskScore * 100)}): ${token.replacementHints.join(" / ")}`,
    ),
  );

  return [
    "한국어 참조 결과를 반드시 반영하세요.",
    modeRule,
    "단, 원문에 없는 숫자, 기관, 날짜, 고유명사는 만들지 마세요.",
    ...lines.slice(0, 12),
  ].join("\n");
}

export async function analyzeTextReferences(text: string, transformMode: TransformMode): Promise<TextReferenceResult> {
  const sentences = await Promise.all(
    splitKoreanSentences(text).map((sentence) => analyzeSentenceReferences(sentence, transformMode)),
  );
  const detectedWords = uniqueStrings(sentences.flatMap((sentence) => sentence.detectedWords));
  const replacementHints = uniqueStrings(sentences.flatMap((sentence) => sentence.replacementHints)).slice(0, 12);
  const tokenCount = sentences.reduce((sum, sentence) => sum + sentence.tokens.length, 0);
  const averageRiskScore = tokenCount
    ? Number((
        sentences.reduce(
          (sum, sentence) => sum + sentence.tokens.reduce((tokenSum, token) => tokenSum + token.riskScore, 0),
          0,
        ) / tokenCount
      ).toFixed(2))
    : 0;
  const topRisks = uniqueStrings(sentences.flatMap((sentence) => sentence.riskSummary.topRisks)).slice(0, 5);
  const base = {
    text,
    transformMode,
    sentences,
    detectedWords,
    replacementHints,
    riskSummary: {
      averageRiskScore,
      topRisks,
      riskLevel: riskLevel(averageRiskScore),
    },
  };

  return {
    ...base,
    promptContext: buildPromptContext(base),
  };
}
