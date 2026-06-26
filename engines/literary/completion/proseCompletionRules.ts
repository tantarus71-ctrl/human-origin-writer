import type { GenreFormatProfile } from "./genreCompletionTypes";

export const proseCompletionProfile: GenreFormatProfile = {
  genreKey: "prose",
  transformMode: "LITERARY",
  formatName: "산문",
  purpose: "사건보다 관찰, 사유, 문장 호흡과 여백으로 정서를 만든다.",
  requiredStructures: ["관찰 장면", "사유의 이동", "감각 디테일", "문장 호흡 변화", "여백 있는 마무리"],
  requiredTechniques: ["작은 사물 관찰", "생각의 굴절", "직접 감정 절제", "느린 리듬", "열린 결말"],
  avoidRules: ["사건 요약", "과한 교훈", "감정 직접 설명", "광고문 같은 문장"],
  minLength: 120,
};
