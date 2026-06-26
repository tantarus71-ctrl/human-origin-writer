import type { DocumentType, TransformMode } from "@/types/document";

export type FictionTechnique = {
  key: string;
  nameKo: string;
  category: string;
  description: string;
  promptRule: string;
  examples: string[];
  weight: number;
};

export const fictionDocumentTypes = new Set(["fiction", "novel", "short_story"]);

export const fictionTechniques: FictionTechnique[] = [
  {
    key: "five_part_structure",
    nameKo: "발단-전개-위기-절정-결말",
    category: "STRUCTURE",
    description: "사건을 단순 설명이 아니라 장면의 진행 구조로 재배치한다.",
    promptRule: "발단, 전개, 위기, 절정, 결말의 흐름을 갖추되 제목처럼 노출하지 말고 자연스러운 서사 문단으로 녹여라.",
    examples: ["발단: 인물과 공간, 작은 균열", "전개: 욕망과 장애물", "결말: 변화의 흔적과 여운"],
    weight: 0.12,
  },
  {
    key: "character_desire",
    nameKo: "인물 욕망",
    category: "CHARACTER",
    description: "주인공이 장면마다 원하는 것을 구체화한다.",
    promptRule: "주인공이 무엇을 원하는지 행동으로 드러내라. 행복해지고 싶다 같은 추상 욕망 대신 지금 얻고 싶은 작은 목표를 둔다.",
    examples: ["오늘만은 말을 끝까지 듣고 싶다", "문자를 지우기 전에 한 번 더 확인하고 싶다"],
    weight: 0.12,
  },
  {
    key: "obstacle_conflict",
    nameKo: "장애물과 갈등",
    category: "CONFLICT",
    description: "욕망을 막는 사람, 상황, 기억, 자기모순을 배치한다.",
    promptRule: "갈등은 설명하지 말고 대사, 침묵, 망설임, 물건의 위치로 보이게 하라.",
    examples: ["문고리를 잡고도 열지 못한다", "말하려는 순간 휴대폰이 꺼진다"],
    weight: 0.12,
  },
  {
    key: "scene_density",
    nameKo: "장면화",
    category: "SCENE",
    description: "요약문을 장소, 시간, 빛, 소리, 온도, 행동이 있는 장면으로 만든다.",
    promptRule: "한 문단마다 장소, 시간, 사물, 행동 중 최소 두 가지를 포함해 장면 밀도를 높여라.",
    examples: ["밤의 버스정류장", "식탁 위 식은 컵", "비에 젖은 현관"],
    weight: 0.12,
  },
  {
    key: "subtext_dialogue",
    nameKo: "대사와 서브텍스트",
    category: "DIALOGUE",
    description: "대사는 정보 전달이 아니라 숨은 감정과 관계를 드러내야 한다.",
    promptRule: "인물이 속마음을 그대로 말하지 않게 하라. 짧은 대사, 끊긴 대답, 회피가 관계를 보여주게 하라.",
    examples: ["밥은 먹었어?", "그건 지금 말할 일이 아니야"],
    weight: 0.1,
  },
  {
    key: "show_dont_tell_fiction",
    nameKo: "Show Don't Tell",
    category: "STYLE",
    description: "감정 설명을 몸짓, 행동, 사물, 침묵으로 바꾼다.",
    promptRule: "외롭다, 슬프다, 불안하다 같은 감정명사를 줄이고 손, 시선, 호흡, 물건을 통해 보여줘라.",
    examples: ["컵 가장자리를 손톱으로 긁었다", "문자를 쓰고 지웠다"],
    weight: 0.1,
  },
  {
    key: "pov_consistency",
    nameKo: "시점 일관성",
    category: "POV",
    description: "한 장면 안에서 시점이 흔들리지 않게 유지한다.",
    promptRule: "기본은 3인칭 제한 시점으로 쓴다. 한 인물의 감각과 인지만 따라가고 다른 인물의 속마음은 추측하지 마라.",
    examples: ["그는 그녀가 화났다고 생각했다", "그녀는 아무 말 없이 컵을 내려놓았다"],
    weight: 0.08,
  },
  {
    key: "object_symbol",
    nameKo: "사물 상징",
    category: "SYMBOL",
    description: "반복되는 사물이 관계와 감정을 대신 말하게 한다.",
    promptRule: "컵, 문, 창문, 휴대폰, 우산 같은 사물을 감정의 매개로 사용하되 과하게 설명하지 마라.",
    examples: ["식은 컵", "닫히지 않는 문", "꺼진 화면"],
    weight: 0.08,
  },
  {
    key: "narrative_tension",
    nameKo: "서사 긴장",
    category: "TENSION",
    description: "독자가 다음 행동과 선택을 궁금해하게 만든다.",
    promptRule: "장면 끝마다 작은 미해결 질문을 남겨라. 결말도 교훈보다 여운으로 닫아라.",
    examples: ["그는 답장을 보내지 않았다", "문밖의 소리는 다시 들리지 않았다"],
    weight: 0.08,
  },
  {
    key: "ending_resonance_fiction",
    nameKo: "결말 여운",
    category: "ENDING",
    description: "구원형 결말보다 변화의 흔적과 열린 질문을 남긴다.",
    promptRule: "결말은 모든 문제를 해결하지 말고 인물이 이전과 달라진 작은 흔적 하나를 보여주며 끝내라.",
    examples: ["그는 컵을 버리지 않았다", "문은 여전히 닫혀 있었지만 손은 더 이상 떨리지 않았다"],
    weight: 0.08,
  },
];

export function shouldUseFictionTechniques(transformMode: TransformMode, documentType: DocumentType | string) {
  return transformMode === "LITERARY" && fictionDocumentTypes.has(String(documentType));
}

export function buildFictionTechniquePrompt(input: {
  transformMode: TransformMode;
  documentType: DocumentType | string;
  originalText: string;
  targetLength?: number;
}) {
  if (!shouldUseFictionTechniques(input.transformMode, input.documentType)) return "";

  const rules = fictionTechniques
    .map((technique, index) =>
      `${index + 1}. ${technique.nameKo}: ${technique.promptRule} 예시: ${technique.examples.slice(0, 2).join(" / ")}`,
    )
    .join("\n");

  const lengthRule = input.targetLength
    ? `목표 글자수는 공백 포함 약 ${input.targetLength}자이며 최종 결과는 90~110% 범위에 맞춘다.`
    : "목표 글자수가 없으면 짧은 소설 장면 또는 단편 도입부로 완성한다.";

  return [
    "소설 전용 Human-Origin 변환 규칙을 적용한다.",
    "목표는 설명문을 예쁘게 고치는 것이 아니라 인물, 욕망, 장애물, 갈등, 장면, 선택, 여운이 있는 소설 장면으로 재구성하는 것이다.",
    "목적은 창작 보조와 서사 품질 개선이며 원문 정서와 핵심 의미는 유지한다.",
    lengthRule,
    "필수 규칙:",
    "- 발단-전개-위기-절정-결말의 흐름을 자연스럽게 포함한다.",
    "- 주인공의 욕망과 장애물을 행동으로 보여준다.",
    "- 감정명사를 직접 반복하지 않는다.",
    "- 대사는 속마음을 설명하지 않고 서브텍스트를 만든다.",
    "- 시점은 기본적으로 3인칭 제한 시점으로 유지한다.",
    "- 결말은 구원이 아니라 변화의 흔적과 여운으로 닫는다.",
    "적용할 소설 기법:",
    rules,
  ].join("\n");
}

export function summarizeFictionTechniques() {
  return fictionTechniques.map(({ key, nameKo, category, weight }) => ({ key, nameKo, category, weight }));
}

export function refineFictionOutput(text: string) {
  return text
    .replace(/깊은 외로움/g, "식은 컵을 오래 바라보는 버릇")
    .replace(/외로움을 느꼈다/g, "빈 의자를 향해 시선을 돌렸다")
    .replace(/그리움/g, "지우지 못한 이름")
    .replace(/불안/g, "초침 소리")
    .replace(/슬픔/g, "접힌 소매")
    .replace(/행복해지고 싶었다/g, "오늘만은 말을 끝까지 듣고 싶었다")
    .replace(/중요한 깨달음을 얻었다/g, "문고리를 잡은 손에 힘을 조금 풀었다")
    .replace(/지우지 못한 연락처이 아닌/g, "지우지 못한 이름 대신");
}
