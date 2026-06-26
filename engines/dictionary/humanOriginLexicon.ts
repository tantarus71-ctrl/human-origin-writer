import type { TransformMode } from "@/types/document";
import type { HumanOriginLexiconEntry } from "./dictionaryAdapter.types";

export const humanOriginLexicon: HumanOriginLexiconEntry[] = [
  {
    word: "효율성",
    category: "ABSTRACT_BUSINESS_TERM",
    aiPatternType: "ABSTRACT_PHRASE",
    humanizeStrategy: "추상적 성과어를 실제 업무에서 관찰 가능한 변화로 바꾼다.",
    officeReplacements: ["처리 시간을 줄인다", "반복 확인을 줄인다", "오류를 줄인다", "담당자가 판단할 기준을 남긴다"],
    literaryReplacements: [],
    riskScore: 0.72,
  },
  {
    word: "경쟁력",
    category: "ABSTRACT_BUSINESS_TERM",
    aiPatternType: "ABSTRACT_PHRASE",
    humanizeStrategy: "막연한 우위 표현을 고객, 비용, 납기, 응답 속도처럼 검증 가능한 결과로 좁힌다.",
    officeReplacements: ["응답 속도를 높인다", "고객 이탈을 줄인다", "비용 구조를 개선한다", "납기 지연을 줄인다"],
    literaryReplacements: [],
    riskScore: 0.7,
  },
  {
    word: "다양한 산업 분야",
    category: "GENERIC_EXPRESSION",
    aiPatternType: "GENERIC_EXPRESSION",
    humanizeStrategy: "넓은 일반론을 구체 업무 장면으로 좁힌다.",
    officeReplacements: [
      "제조, 물류, 고객센터처럼 반복 판단이 많은 영역",
      "상담, 재고 관리, 품질 점검 업무",
      "보고서 작성, 문의 분류, 일정 조율 업무",
    ],
    literaryReplacements: [],
    riskScore: 0.85,
  },
  {
    word: "중요한 역할",
    category: "VAGUE_CONTRIBUTION",
    aiPatternType: "GENERIC_EXPRESSION",
    humanizeStrategy: "기여한다는 평가보다 무엇을 줄이고 무엇을 빠르게 하는지 쓴다.",
    officeReplacements: ["반복 판단을 줄인다", "처리 순서를 정리한다", "검토 기준을 남긴다", "담당자가 놓친 항목을 다시 보게 한다"],
    literaryReplacements: ["말없이 남아 있는 무게", "한 장면을 움직이는 작은 힘"],
    riskScore: 0.68,
  },
  {
    word: "향상",
    category: "VAGUE_IMPROVEMENT",
    aiPatternType: "CLAIM_OVERREACH",
    humanizeStrategy: "좋아진다는 표현을 관찰 가능한 변화로 낮춘다.",
    officeReplacements: ["확인 시간이 줄어든다", "응답 누락이 줄어든다", "작업 순서가 분명해진다"],
    literaryReplacements: [],
    riskScore: 0.62,
  },
  {
    word: "기여",
    category: "VAGUE_CONTRIBUTION",
    aiPatternType: "CLAIM_OVERREACH",
    humanizeStrategy: "기여라는 추상 동사를 구체 행동으로 바꾼다.",
    officeReplacements: ["분류한다", "기록한다", "알려준다", "비교한다", "우선순위를 정한다"],
    literaryReplacements: [],
    riskScore: 0.58,
  },
  {
    word: "외로움",
    category: "DIRECT_EMOTION",
    aiPatternType: "DIRECT_EMOTION",
    humanizeStrategy: "감정명을 반복하지 말고 장면, 사물, 행동으로 감정을 보이게 한다.",
    officeReplacements: [],
    literaryReplacements: ["불 꺼진 창문", "빈 의자", "늦은 버스", "컵에 남은 미지근한 물", "대답 없는 휴대폰 화면"],
    riskScore: 0.78,
  },
  {
    word: "그리움",
    category: "DIRECT_EMOTION",
    aiPatternType: "DIRECT_EMOTION",
    humanizeStrategy: "감정을 설명하지 말고 남아 있는 물건과 몸의 반응으로 옮긴다.",
    officeReplacements: [],
    literaryReplacements: ["오래된 사진", "접힌 편지", "문득 멈춘 발걸음", "손끝에 남은 온기"],
    riskScore: 0.74,
  },
  {
    word: "불안",
    category: "DIRECT_EMOTION",
    aiPatternType: "DIRECT_EMOTION",
    humanizeStrategy: "불안이라는 이름보다 반복 행동, 소리, 작은 물건을 보여준다.",
    officeReplacements: [],
    literaryReplacements: ["시계 초침 소리", "문틈의 빛", "마른 입술", "반복해서 확인하는 잠금장치"],
    riskScore: 0.75,
  },
];

export function findHumanOriginLexiconEntry(word: string) {
  const normalized = word.trim();
  return humanOriginLexicon.find((entry) => entry.word === normalized) ?? null;
}

export function findLexiconMatches(text: string) {
  return humanOriginLexicon
    .map((entry) => {
      const startOffset = text.indexOf(entry.word);
      if (startOffset < 0) return null;
      return {
        entry,
        startOffset,
        endOffset: startOffset + entry.word.length,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
}

export function replacementsForMode(entry: HumanOriginLexiconEntry, transformMode: TransformMode) {
  return transformMode === "OFFICE" ? entry.officeReplacements : entry.literaryReplacements;
}
