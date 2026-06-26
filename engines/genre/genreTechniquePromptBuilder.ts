import type { TransformMode } from "@/types/document";
import { getLocalGenreTechniques, normalizeGenreKey, shouldUseGenericGenreTechniques } from "./genreTechniqueReference";

export function buildGenreTechniquePrompt(input: {
  transformMode: TransformMode;
  documentType: string;
  originalText: string;
  targetLength?: number;
}) {
  if (!shouldUseGenericGenreTechniques(input.transformMode, input.documentType)) return "";

  const genreKey = normalizeGenreKey(input.documentType);
  const isLiterary = input.transformMode === "LITERARY";
  const techniques = getLocalGenreTechniques(genreKey, input.transformMode);
  const rules = techniques
    .map((technique, index) => {
      const avoid = technique.avoidRules?.length ? ` 피할 것: ${technique.avoidRules.join(", ")}` : "";
      return `${index + 1}. ${technique.nameKo}: ${technique.promptRule} 예시: ${technique.examples.slice(0, 3).join(" / ")}.${avoid}`;
    })
    .join("\n");

  const lengthRule = input.targetLength
    ? `목표 글자수는 공백 포함 약 ${input.targetLength}자이며 최종 결과는 90~110% 범위에 맞춘다.`
    : "목표 글자수가 없으면 장르에 맞는 자연스러운 분량으로 완성한다.";

  const commonRule = input.transformMode === "OFFICE"
    ? [
        "OFFICE 공통 규칙:",
        "- 추상어를 구체 업무 결과로 바꾼다.",
        "- 일반론을 실제 업무 장면으로 좁힌다.",
        "- 근거, 실행 항목, 기대 효과, 리스크를 명확히 한다.",
        "- 숫자나 사실을 임의로 만들지 않는다.",
        "- 독자가 바로 판단하고 실행할 수 있게 쓴다.",
      ].join("\n")
    : [
        "LITERARY 공통 규칙:",
        "- 감정명사는 장면, 사물, 행동, 감각으로 바꾼다.",
        "- 원문 정서와 핵심 의미를 유지한다.",
        "- 장르의 독자 기대에 맞는 문장 호흡과 구조를 사용한다.",
        "- 교훈형 결말과 과장된 수사를 피한다.",
      ].join("\n");
  const proseRule = isLiterary && genreKey === "prose"
    ? [
        "산문 전용 강화 규칙:",
        "- 산문은 소설처럼 사건을 몰고 가지 않는다. 관찰, 기억, 사유, 감각, 여백을 중심에 둔다.",
        "- 첫 문장은 추상 주제보다 사물, 장소, 빛, 소리, 촉감 같은 관찰에서 시작한다.",
        "- 장면에서 생각으로, 생각에서 기억으로 천천히 이동하되 결론을 너무 빨리 내리지 않는다.",
        "- 외로움, 슬픔, 그리움, 불안 같은 감정명사는 직접 말하지 말고 컵, 창문, 의자, 오래된 사진, 대답 없는 화면 같은 사물로 보여준다.",
        "- 마지막 문장은 교훈이 아니라 여운이어야 한다. 닫힌 결론보다 남겨진 사물이나 조용한 질문으로 끝낸다.",
      ].join("\n")
    : "";
  const essayRule = isLiterary && genreKey === "essay"
    ? [
        "에세이 전용 강화 규칙:",
        "- 에세이는 산문과 소설의 중간이다. 사건을 꾸미기보다 실제 경험이 생각의 변화로 이어지는 흐름을 만든다.",
        "- 일반론은 개인 경험으로 바꾼다. 경험이 부족하면 사용자에게 필요한 경험 질문을 떠올리되, 최종문은 원문 범위를 벗어난 사실을 만들지 않는다.",
        "- 첫 문단은 작은 장면, 물건, 행동에서 시작한다.",
        "- 그때의 감정과 지금의 해석을 분리한다. '그때는 몰랐지만 지금은...' 같은 시간의 거리를 자연스럽게 만든다.",
        "- 실패, 망설임, 부끄러움, 후회 같은 인간적인 흔적을 과하지 않게 넣는다.",
        "- 독자를 가르치지 말고 공감하게 한다. 결론은 명령이나 교훈이 아니라 조용한 통찰이어야 한다.",
      ].join("\n")
    : "";
  const memoirRule = isLiterary && genreKey === "memoir"
    ? [
        "회고록 전용 강화 규칙:",
        "- 회고록은 에세이보다 긴 시간의 결을 다룬다. 한 사건의 교훈보다 한 사람이 어떤 시간을 지나왔는지 보여준다.",
        "- 인생을 요약하지 말고 기억의 문을 여는 장면, 장소, 물건, 냄새, 몸의 감각으로 시작한다.",
        "- 과거의 나와 현재의 나를 분리한다. 그때는 몰랐던 것과 지금 조금 다르게 보이는 것을 함께 둔다.",
        "- 관계는 사랑, 희생, 미안함 같은 단어보다 행동, 반복, 말투, 남은 물건으로 보여준다.",
        "- 전환점은 거창하게 꾸미지 말고 그 이후 달라진 작은 습관이나 시선으로 드러낸다.",
        "- 마지막은 교훈이 아니라 삶의 결이어야 한다. 아직 남은 냄새, 물건, 말, 장면으로 닫는다.",
      ].join("\n")
    : "";

  return [
    "범용 장르별 Human-Origin 변환 기법을 적용한다.",
    `대상 장르: ${genreKey}`,
    "목적은 장르 적합성, 의미 보존, 한국어 표현 정확도, 사용자 의도 반영이다.",
    lengthRule,
    commonRule,
    proseRule,
    essayRule,
    memoirRule,
    "장르별 적용 규칙:",
    rules,
  ].join("\n");
}

export function summarizeGenreTechniquePrompt(input: { transformMode: TransformMode; documentType: string }) {
  const genreKey = normalizeGenreKey(input.documentType);
  const techniques = getLocalGenreTechniques(genreKey, input.transformMode);
  return {
    genreKey,
    transformMode: input.transformMode,
    appliedTechniqueCount: techniques.length,
    techniques: techniques.map(({ techniqueKey, nameKo, category, promptRule }) => ({
      techniqueKey,
      nameKo,
      category,
      promptRule,
    })),
    scoreReasons: techniques.map((technique) => `${technique.nameKo} 기준을 변환 프롬프트에 반영했습니다.`),
  };
}
