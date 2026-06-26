import type { GenreFormatProfile } from "./genreCompletionTypes";

export const poetryCompletionProfile: GenreFormatProfile = {
  genreKey: "poetry",
  transformMode: "LITERARY",
  formatName: "시",
  purpose: "정서를 직접 설명하지 않고 이미지, 행갈이, 리듬, 여백으로 감각화한다.",
  requiredStructures: ["핵심 이미지", "행갈이", "감각 묘사", "정서의 지연", "여운 있는 끝"],
  requiredTechniques: ["낯설게 보기", "구체 사물", "소리 또는 촉감", "침묵과 여백", "반복 없는 이미지 전개"],
  avoidRules: ["감정명사 반복", "교훈형 결말", "진부한 비유", "설명문식 문장"],
  minLength: 80,
};
