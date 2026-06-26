import type { DocumentType, TransformMode } from "@/types/document";

export type PoetryTechnique = {
  key: string;
  nameKo: string;
  category: string;
  description: string;
  promptRule: string;
  examples: string[];
  weight: number;
};

export const poetryTechniques: PoetryTechnique[] = [
  {
    key: "show_dont_tell",
    nameKo: "낯설게 보여주기",
    category: "IMAGE",
    description: "감정명을 직접 쓰지 않고 사물, 장면, 행동이 감정을 말하게 한다.",
    promptRule: "감정어를 직접 설명하지 말고 불 꺼진 창문, 빈 의자, 늦은 버스처럼 감정을 담은 사물과 장면으로 바꿔라.",
    examples: ["외로움 -> 불 꺼진 창문", "그리움 -> 접힌 편지", "불안 -> 시계 초침 소리"],
    weight: 0.2,
  },
  {
    key: "image_conversion",
    nameKo: "이미지화",
    category: "IMAGE",
    description: "추상어를 시각적이고 만질 수 있는 이미지로 변환한다.",
    promptRule: "추상적인 설명을 구체 이미지 1~3개로 압축하고, 같은 이미지가 과하게 반복되지 않게 하라.",
    examples: ["외로움 -> 빈 의자, 늦은 버스, 꺼진 창문", "상실 -> 비어 있는 우편함"],
    weight: 0.2,
  },
  {
    key: "sensory_layering",
    nameKo: "감각화",
    category: "SENSORY",
    description: "시각, 청각, 촉각, 후각, 미각 중 최소 두 가지 감각을 자연스럽게 배치한다.",
    promptRule: "감각을 나열하지 말고 장면 속에 숨겨 배치하라. 최소 두 가지 감각이 문장 안에서 작동해야 한다.",
    examples: ["차가운 공기", "멀어지는 발소리", "미지근한 물", "마른 입술"],
    weight: 0.18,
  },
  {
    key: "line_break_rhythm",
    nameKo: "행갈이와 리듬",
    category: "RHYTHM",
    description: "감정이 바뀌는 지점, 시선이 이동하는 지점에서 행을 나누어 호흡을 만든다.",
    promptRule: "문장을 산문처럼 이어 쓰지 말고 시선, 침묵, 전환 지점에서 행을 나누어라.",
    examples: ["아직 / 불빛은 꺼지지 않았다", "나는 한동안 / 같은 자리에 있었다"],
    weight: 0.12,
  },
  {
    key: "silence_and_omission",
    nameKo: "여백과 생략",
    category: "SILENCE",
    description: "모든 이유를 설명하지 않고 독자가 해석할 수 있는 빈칸을 남긴다.",
    promptRule: "결론과 이유를 모두 말하지 말고, 마지막 행에는 사운드와 여백을 남겨라.",
    examples: ["그날 이후 / 컵은 식탁 끝에만 있었다", "휴대폰 화면은 / 다시 어두워졌다"],
    weight: 0.12,
  },
  {
    key: "fresh_metaphor",
    nameKo: "낡은 비유 제거",
    category: "METAPHOR",
    description: "별처럼 빛난다, 마음은 바다 같다 같은 진부한 비유를 피한다.",
    promptRule: "진부한 비유를 쓰지 말고, 장면 안의 사물 관계에서 은유를 만들라.",
    examples: ["침묵은 식탁 위에 남은 그림자", "창문은 대답하지 않는 얼굴"],
    weight: 0.1,
  },
  {
    key: "symbolic_object",
    nameKo: "상징물",
    category: "SYMBOL",
    description: "작은 사물 하나가 전체 감정을 대신 말하게 한다.",
    promptRule: "감정을 설명하는 대신 중심 사물 하나를 반복하되 1~2회만 조용히 되돌려라.",
    examples: ["컵", "창문", "빈 의자", "꺼진 화면", "우편함"],
    weight: 0.08,
  },
  {
    key: "ending_resonance",
    nameKo: "마지막 행의 울림",
    category: "ENDING",
    description: "마지막 행은 닫힌 결론보다 열린 잔향을 남긴다.",
    promptRule: "마지막 행은 감정명을 말하지 말고 사물, 소리, 시선 중 하나로 끝내라.",
    examples: ["불빛은 아직 / 꺼지지 않았다", "화면은 / 다시 어두워졌다"],
    weight: 0.05,
  },
];

export function shouldUsePoetryTechniques(transformMode: TransformMode, documentType: DocumentType | string) {
  return transformMode === "LITERARY" && documentType === "poetry";
}

export function buildPoetryTechniquePrompt(input: {
  transformMode: TransformMode;
  documentType: DocumentType | string;
  originalText: string;
  targetLength?: number;
}) {
  if (!shouldUsePoetryTechniques(input.transformMode, input.documentType)) return "";

  const rules = poetryTechniques
    .map((technique, index) =>
      `${index + 1}. ${technique.nameKo}: ${technique.promptRule} 예시: ${technique.examples.slice(0, 2).join(" / ")}`,
    )
    .join("\n");

  const lengthRule = input.targetLength
    ? `목표 글자수는 공백 포함 약 ${input.targetLength}자이며, 최종 결과는 90~110% 범위에 맞춘다.`
    : "목표 글자수가 없으면 짧더라도 완결된 자유시 형태로 쓴다.";

  return [
    "시 전용 Human-Origin 변환 규칙을 적용한다.",
    "목표는 예쁜 문장이 아니라 감정, 장면, 사물, 감각, 여백으로 시적 문장을 재구성하는 것이다.",
    "AI 탐지 회피가 아니라 창작 보조와 한국어 표현 품질 개선이 목적이다.",
    lengthRule,
    "필수 규칙:",
    "- 감정명을 직접 반복하지 않는다.",
    "- 원문에 없는 다른 감정명사로 바꾸지 않는다.",
    "- 중심 이미지는 1~3개만 유지한다.",
    "- 최소 두 가지 감각을 장면 속에 배치한다.",
    "- 행갈이를 사용해 호흡과 여백을 만든다.",
    "- 진부한 비유를 제거한다.",
    "- 마지막 행은 닫힌 결론보다 잔향을 남긴다.",
    "적용할 시 기법:",
    rules,
  ].join("\n");
}

export function summarizePoetryTechniques() {
  return poetryTechniques.map(({ key, nameKo, category, weight }) => ({ key, nameKo, category, weight }));
}

export function refinePoetryOutput(text: string) {
  return text
    .replace(/그리움의 잔해/g, "오래 접힌 사진의 그림자")
    .replace(/깊은 외로움/g, "불 꺼진 창문")
    .replace(/외로움/g, "빈 의자")
    .replace(/그리움/g, "접힌 편지")
    .replace(/불안/g, "초침 소리")
    .replace(/슬픔/g, "젖은 소매")
    .replace(/고독/g, "닫힌 창문")
    .replace(/쓸쓸함/g, "식은 물")
    .replace(/느꼈다/g, "가만히 붙잡았다")
    .replace(/느끼며/g, "손끝에 두고")
    .replace(/접힌 편지이란 이름의/g, "접힌 편지 같은")
    .replace(/느낌을 받았다/g, "정적을 손끝에 두었다")
    .replace(/내 마음의 구석/g, "가슴 안쪽의 어두운 자리");
}
