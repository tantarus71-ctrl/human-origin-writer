import type { TransformMode } from "@/types/document";
import type { HumanOriginLexiconEntry } from "./dictionaryAdapter.types";
import { replacementsForMode } from "./humanOriginLexicon";

export function replacementHintsForEntry(entry: HumanOriginLexiconEntry, transformMode: TransformMode) {
  const direct = replacementsForMode(entry, transformMode);
  const fallback = transformMode === "OFFICE" ? entry.officeReplacements : entry.literaryReplacements;
  return (direct.length ? direct : fallback).slice(0, 5);
}

export function fallbackHintsForLabel(label: string, transformMode: TransformMode) {
  if (transformMode === "OFFICE") {
    if (label === "LACK_OF_EVIDENCE") return ["근거가 되는 사례를 한 가지 붙인다", "실제 업무 지표나 관찰 가능한 변화를 제시한다"];
    if (label === "FORMULAIC_ENDING") return ["문장을 실행 항목으로 끝낸다", "누가 무엇을 확인할지 적는다"];
    return ["구체 업무 장면으로 좁힌다", "검증 가능한 결과로 낮춘다"];
  }

  if (label === "DIRECT_EMOTION") return ["감정명을 장면과 사물로 바꾼다", "몸의 반응이나 주변 소리로 보여준다"];
  if (label === "RHYTHM_UNIFORMITY") return ["행갈이와 호흡을 달리한다", "짧은 문장과 긴 문장을 섞는다"];
  return ["사물, 감각, 행동으로 표현을 옮긴다", "설명보다 장면을 먼저 둔다"];
}
