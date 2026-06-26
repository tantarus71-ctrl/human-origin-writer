import type { GenreFormatProfile } from "./genreCompletionTypes";

export const essayCompletionProfile: GenreFormatProfile = {
  genreKey: "essay",
  transformMode: "LITERARY",
  formatName: "에세이",
  purpose: "개인 경험에서 생각이 바뀌는 흐름을 자연스럽게 드러낸다.",
  requiredStructures: ["개인 장면", "문제의식", "생각의 변화", "조심스러운 판단", "담백한 결론"],
  requiredTechniques: ["경험 기반 사유", "구체 장면", "과장 없는 고백", "독자와의 거리 조절", "자연스러운 전환"],
  avoidRules: ["자기계발식 결론", "일방적 주장", "감상만 나열", "근거 없는 단정"],
  minLength: 180,
};
