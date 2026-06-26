import type { TransformMode } from "@/types/document";

export type LiteraryMasterFeature = {
  key: string;
  nameKo: string;
  category: string;
  description: string;
  promptRule: string;
  examples: string[];
  weight: number;
};

export const literaryMasterFeatures: LiteraryMasterFeature[] = [
  {
    key: "authorial_gaze",
    nameKo: "작가의 시선",
    category: "GAZE",
    description: "평범한 장면을 자기만의 관찰 각도로 다시 본다.",
    promptRule: "흔한 표현으로 장면을 설명하지 말고, 사물과 공간을 조금 낯설게 보라. 독자가 지나쳤을 법한 작은 움직임이나 위치를 먼저 잡는다.",
    examples: ["비가 거리를 적신다보다 빗물이 발자국의 윤곽을 흐린다", "창문은 바깥을 보여주는 물건이 아니라 안쪽의 사람을 비추는 물건이다"],
    weight: 0.12,
  },
  {
    key: "emotional_delay",
    nameKo: "정서의 지연",
    category: "EMOTION",
    description: "감정을 바로 말하지 않고 사물, 행동, 침묵 뒤에 늦게 드러낸다.",
    promptRule: "외롭다, 그립다, 슬프다 같은 감정어를 먼저 쓰지 말고 컵, 의자, 창문, 손, 시선, 멈춘 행동을 앞세운다.",
    examples: ["그 사람이 쓰던 컵이 아직 찬장 앞에 있다", "아무도 그 컵을 바로 놓지 않았다"],
    weight: 0.1,
  },
  {
    key: "symbolic_system",
    nameKo: "상징 체계",
    category: "SYMBOL",
    description: "사물이 감정과 관계를 대신 말하게 한다.",
    promptRule: "상징을 설명하지 말고 반복 배치한다. 문, 창문, 컵, 의자, 사진, 불빛 같은 사물에 감정의 위치를 맡긴다.",
    examples: ["문은 선택과 망설임", "창문은 거리와 단절", "컵은 기억과 관계"],
    weight: 0.09,
  },
  {
    key: "motif_evolution",
    nameKo: "모티프 반복과 변화",
    category: "MOTIF",
    description: "같은 사물이나 이미지가 반복되되 의미가 조금씩 달라지게 한다.",
    promptRule: "중심 사물이나 이미지를 처음, 중간, 끝에 다르게 배치한다. 반복은 설명이 아니라 의미의 변화여야 한다.",
    examples: ["처음의 컵은 습관, 중간의 컵은 부재, 마지막 컵은 버리지 못한 기억"],
    weight: 0.07,
  },
  {
    key: "silence_subtext",
    nameKo: "침묵과 서브텍스트",
    category: "SUBTEXT",
    description: "말보다 말하지 못한 것, 행동으로 드러나는 긴장을 사용한다.",
    promptRule: "감정을 대사로 설명하지 말고 시선 회피, 물건 위치 변경, 멈춘 손, 닫히지 않은 문으로 전달한다.",
    examples: ["그녀는 컵을 내려놓았지만 손잡이를 내 쪽으로 돌리지 않았다"],
    weight: 0.09,
  },
  {
    key: "absence_lack",
    nameKo: "결핍과 부재",
    category: "ABSENCE",
    description: "없는 사람, 하지 못한 말, 보내지 못한 문자, 버리지 못한 물건을 중심 긴장으로 쓴다.",
    promptRule: "있었던 것보다 사라졌거나 끝내 하지 못한 것을 남긴다. 결핍이 장면의 중심이 되게 한다.",
    examples: ["보내지 못한 문장", "닫히지 않은 문", "버리지 못한 물건"],
    weight: 0.08,
  },
  {
    key: "irony_tension",
    nameKo: "아이러니와 긴장",
    category: "IRONY",
    description: "말과 행동, 의도와 결과, 기억과 현재가 어긋나는 지점을 만든다.",
    promptRule: "괜찮다고 말하지만 손이 떨리거나, 떠나겠다고 하지만 문 앞에서 멈추는 식의 작은 모순을 둔다.",
    examples: ["잊었다고 말하면서도 이름을 느리게 부른다", "괜찮다고 말한 뒤 컵을 너무 오래 쥔다"],
    weight: 0.07,
  },
  {
    key: "sentence_temperature",
    nameKo: "문장 온도",
    category: "STYLE",
    description: "장면의 감정 온도에 맞게 문장을 차갑게, 따뜻하게, 건조하게, 고백적으로 조절한다.",
    promptRule: "감정이 강할수록 문장은 오히려 절제한다. 모든 문장을 같은 온도와 길이로 만들지 않는다.",
    examples: ["차갑게: 그 말은 오래 남았다", "고백적으로: 나는 아직 그 말을 다 이해하지 못한다"],
    weight: 0.08,
  },
  {
    key: "voice_stability",
    nameKo: "문체 일관성",
    category: "VOICE",
    description: "비유 밀도, 문장 길이, 시점, 감정 온도가 흔들리지 않게 한다.",
    promptRule: "한 결과물 안에서 문체가 갑자기 광고문, 보고서, 교훈문으로 바뀌지 않게 유지한다.",
    examples: ["문장 호흡 유지", "시점 유지", "비유 밀도 조절"],
    weight: 0.08,
  },
  {
    key: "pov_ethics",
    nameKo: "시점의 윤리",
    category: "POV",
    description: "화자가 알 수 없는 타인의 속마음을 함부로 단정하지 않는다.",
    promptRule: "한 인물이 알 수 있는 감각과 추측만 쓴다. 다른 사람의 마음은 표정, 행동, 침묵으로만 보여준다.",
    examples: ["그녀가 미워했다고 쓰지 말고, 그녀가 내 이름을 부르지 않았다고 쓴다"],
    weight: 0.07,
  },
  {
    key: "temporal_texture",
    nameKo: "시간 구조",
    category: "TIME",
    description: "현재, 과거, 기억, 여운을 직선이 아니라 자연스러운 회상과 해석으로 배치한다.",
    promptRule: "지금의 장면에서 과거의 조각으로 이동하고, 다시 현재의 사물로 돌아오게 한다.",
    examples: ["현재의 컵에서 과거의 대화로, 다시 식은 컵으로 돌아오기"],
    weight: 0.06,
  },
  {
    key: "interpretive_space",
    nameKo: "독자의 해석 공간",
    category: "ENDING",
    description: "모든 의미를 닫지 않고 독자가 머물 수 있는 여백과 마지막 울림을 남긴다.",
    promptRule: "결말은 교훈이나 해설로 끝내지 말고 사물, 침묵, 작은 행동, 열린 질문으로 끝낸다.",
    examples: ["그는 컵을 버리지 않았다", "문은 닫혀 있었지만 불빛은 남아 있었다"],
    weight: 0.08,
  },
];

export function shouldUseLiteraryMasterFeatures(transformMode: TransformMode) {
  return transformMode === "LITERARY";
}

export function buildLiteraryMasterFeaturePrompt(input: {
  transformMode: TransformMode;
  documentType: string;
  originalText: string;
}) {
  if (!shouldUseLiteraryMasterFeatures(input.transformMode)) return "";

  const rules = literaryMasterFeatures
    .map((feature, index) => `${index + 1}. ${feature.nameKo}: ${feature.promptRule} 예시: ${feature.examples.slice(0, 2).join(" / ")}`)
    .join("\n");

  return [
    "문학 마스터 품질 레이어를 모든 문학 변환에 적용한다.",
    "목적은 AI 탐지 회피가 아니라 장르 적합성, 문학적 깊이, 의미 보존, 한국어 표현 품질 향상이다.",
    "좋은 문장은 장면, 감각, 정서, 리듬, 여백을 함께 가져야 한다.",
    "금지: 감정 직접 설명, 교훈형 결론, 진부한 비유, 모든 의미를 해설하는 문장, 문체 흔들림, 원문에 없는 구체 사실 invent.",
    "최종 결과는 해당 장르의 기존 규칙을 우선하되 아래 문학 요소를 자연스럽게 겹쳐 적용한다.",
    rules,
  ].join("\n");
}

export function summarizeLiteraryMasterFeatures(transformMode: TransformMode) {
  const enabled = shouldUseLiteraryMasterFeatures(transformMode);
  return {
    enabled,
    appliedFeatureCount: enabled ? literaryMasterFeatures.length : 0,
    features: enabled
      ? literaryMasterFeatures.map(({ key, nameKo, category, weight }) => ({ key, nameKo, category, weight }))
      : [],
    scoreReasons: enabled
      ? literaryMasterFeatures.slice(0, 6).map((feature) => `${feature.nameKo} 기준을 문학 변환 프롬프트에 반영했습니다.`)
      : [],
  };
}

export function refineLiteraryMasterOutput(text: string, transformMode: TransformMode) {
  if (!shouldUseLiteraryMasterFeatures(transformMode)) return text;

  return text
    .replace(/깊은 외로움/g, "불 꺼진 창문 앞에 오래 남은 시간")
    .replace(/외로움을 느꼈다/g, "빈 의자 쪽으로 시선이 오래 머물렀다")
    .replace(/그리움을 느꼈다/g, "지우지 못한 이름을 한 번 더 바라보았다")
    .replace(/슬픔을 느꼈다/g, "접힌 소매 끝을 오래 만지작거렸다")
    .replace(/불안을 느꼈다/g, "초침 소리를 몇 번이나 다시 세었다")
    .replace(/중요한 깨달음을 얻었다/g, "그 문장 앞에서 한참을 멈추었다")
    .replace(/인생의 전환점이었다/g, "그 뒤로 걷는 방향이 조금 달라졌다")
    .replace(/모든 것이 변했다/g, "몇 가지는 달라졌고 몇 가지는 그대로 남았다")
    .replace(/아름다운 추억/g, "오래 지워지지 않은 자국")
    .replace(/마음 깊이/g, "말이 닿기 전의 자리");
}
