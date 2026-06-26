import type { TransformMode } from "@/types/document";
import { normalizeGenreKey, shouldUseGenericGenreTechniques } from "./genreTechniqueReference";

export function refineGenreOutput(input: {
  text: string;
  transformMode: TransformMode;
  documentType: string;
}) {
  if (!shouldUseGenericGenreTechniques(input.transformMode, input.documentType)) return input.text;

  const genreKey = normalizeGenreKey(input.documentType);
  let text = input.text
    .replace(/중요한 역할을 한다/g, "구체적인 판단 기준을 만든다")
    .replace(/다양한 산업 분야/g, "반복 판단이 많은 업무 영역")
    .replace(/효율성을 향상/g, "처리 시간을 줄이고 확인 절차를 줄임")
    .replace(/경쟁력을 강화/g, "응답 속도와 실행 정확도를 높임");

  if (input.transformMode === "LITERARY") {
    text = text
      .replace(/깊은 외로움/g, "불 꺼진 창문 앞에 오래 머무는 시간")
      .replace(/외로움을 느꼈다/g, "대답 없는 화면을 내려다보았다")
      .replace(/외로움/g, "빈 의자")
      .replace(/그리움/g, "지우지 못한 이름")
      .replace(/고독/g, "불 꺼진 창문")
      .replace(/슬픔을 느꼈다/g, "접힌 소매 끝을 만지작거렸다")
      .replace(/슬픔/g, "접힌 소매")
      .replace(/불안을 느꼈다/g, "초침 소리를 몇 번이나 세었다");
  }

  if (genreKey === "prose") {
    text = text
      .replace(/나는 /g, "")
      .replace(/깨달았다/g, "한참 뒤에야 알 것 같았다")
      .replace(/중요한 의미를 가진다/g, "쉽게 버려지지 않았다")
      .replace(/마음 깊이/g, "컵 가장자리처럼")
      .replace(/아름다운 기억/g, "오래 남은 자국");
  }

  if (genreKey === "essay") {
    text = text
      .replace(/우리는 모두/g, "나 역시 한동안")
      .replace(/중요한 경험이다/g, "쉽게 지나가지 않는 경험이었다")
      .replace(/성장하게 만든다/g, "조금 다른 방식으로 나를 보게 했다")
      .replace(/깨달음을 얻었다/g, "그 일을 지나고 나서야 조금 다르게 보였다")
      .replace(/앞으로는/g, "다음번에는");
  }

  if (genreKey === "memoir") {
    text = text
      .replace(/나는 많은 어려움을 겪었다/g, "그 시절의 냄새는 아직도 먼저 떠오른다")
      .replace(/그 경험은 나를 성장시켰다/g, "그 일을 지나고 나서야 그때의 내가 조금 다르게 보였다")
      .replace(/인생의 전환점이었다/g, "그 뒤로 걷는 방향이 조금 달라졌다")
      .replace(/가족의 사랑/g, "말없이 내 쪽으로 밀어주던 접시")
      .replace(/모든 것이 변했다/g, "몇 가지는 달라졌고, 몇 가지는 여전히 남아 있었다");
  }

  if (genreKey === "email") {
    text = text.replace(/검토 부탁드립니다/g, "확인 후 회신 부탁드립니다");
  }

  if (genreKey === "operation_manual" && !/1\.|2\.|3\./.test(text)) {
    text = `1. ${text}`;
  }

  return text;
}
