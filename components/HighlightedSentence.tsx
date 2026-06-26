import type { ReactNode } from "react";
import type { DetectedPattern } from "@/types/sentence";

type HighlightedSentenceProps = {
  text: string;
  patterns: DetectedPattern[];
  className?: string;
};

const labelMap: Record<string, string> = {
  GENERIC_EXPRESSION: "일반적 표현",
  ABSTRACT_PHRASE: "추상어",
  FORMULAIC_ENDING: "공식적 종결",
  LACK_OF_EVIDENCE: "근거 부족",
  CLAIM_PATTERN: "강한 단정",
  DIRECT_EMOTION_DECLARATION: "감정 직접 설명",
  CLICHE_EXPRESSION: "상투 표현",
  CLICHE_METAPHOR: "상투 비유",
  OVERLY_PRETTY_SENTENCE: "장식적 문장",
  SENSORY_CLICHE: "감각 클리셰",
  AWKWARD_IMAGE_CHAIN: "어색한 이미지 연결",
  TRANSLATIONESE: "번역투",
  REPETITIVE_CONNECTOR: "반복 접속어",
  RHYTHM_UNIFORMITY: "균일한 문장 리듬",
  WEAK_SPECIFICITY: "구체성 부족",
  OVERUSED_ADVERB: "부사 과다",
  WORD_REPETITION: "단어 반복",
  OFFICE_VAGUE_ACTION: "모호한 실행 표현",
  OFFICE_MISSING_OWNER: "담당/기준 불명확",
};

function getHighlightClass(type: string) {
  switch (type) {
    case "GENERIC_EXPRESSION":
    case "WEAK_SPECIFICITY":
      return "border-red-200 bg-red-100 text-red-700";
    case "ABSTRACT_PHRASE":
    case "DIRECT_EMOTION_DECLARATION":
      return "border-purple-200 bg-purple-100 text-purple-700";
    case "FORMULAIC_ENDING":
    case "REPETITIVE_CONNECTOR":
    case "OVERUSED_ADVERB":
      return "border-orange-200 bg-orange-100 text-orange-700";
    case "LACK_OF_EVIDENCE":
    case "CLAIM_PATTERN":
    case "OFFICE_VAGUE_ACTION":
    case "OFFICE_MISSING_OWNER":
      return "border-yellow-200 bg-yellow-100 text-yellow-800";
    case "CLICHE_EXPRESSION":
    case "CLICHE_METAPHOR":
    case "OVERLY_PRETTY_SENTENCE":
    case "SENSORY_CLICHE":
    case "AWKWARD_IMAGE_CHAIN":
      return "border-violet-200 bg-violet-100 text-violet-700";
    case "RHYTHM_UNIFORMITY":
    case "WORD_REPETITION":
      return "border-blue-200 bg-blue-100 text-blue-700";
    default:
      return "border-gray-200 bg-gray-100 text-gray-700";
  }
}

export function patternLabel(type: string) {
  return labelMap[type] ?? type;
}

export function HighlightedSentence({ text, patterns, className }: HighlightedSentenceProps) {
  const sorted = [...patterns]
    .filter((pattern) =>
      pattern.startOffset >= 0
      && pattern.endOffset > pattern.startOffset
      && pattern.endOffset <= text.length,
    )
    .sort((a, b) => a.startOffset - b.startOffset);
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const pattern of sorted) {
    if (pattern.startOffset < cursor) continue;

    if (cursor < pattern.startOffset) {
      parts.push(text.slice(cursor, pattern.startOffset));
    }

    const matched = text.slice(pattern.startOffset, pattern.endOffset);
    parts.push(
      <mark
        key={`${pattern.patternType}-${pattern.startOffset}-${pattern.endOffset}`}
        className={`mx-0.5 rounded border px-1.5 py-0.5 font-medium ${getHighlightClass(pattern.patternType)}`}
        title={`${patternLabel(pattern.patternType)} - 위험도 ${Math.round(pattern.severity * 100)}%`}
      >
        {matched}
      </mark>,
    );

    cursor = pattern.endOffset;
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return <p className={className ?? "whitespace-pre-wrap leading-8 text-slate-900"}>{parts}</p>;
}
