import type { GenreFormatProfile } from "./genreCompletionTypes";

export const memoirCompletionProfile: GenreFormatProfile = {
  genreKey: "memoir",
  transformMode: "LITERARY",
  formatName: "회고록",
  purpose: "과거의 감각과 현재의 판단이 함께 남는 기억의 문장을 만든다.",
  requiredStructures: ["기억의 시간", "구체 장소", "당시 몸감각", "현재의 해석", "삶의 결 변화"],
  requiredTechniques: ["시간의 왕복", "사소한 물건", "자기미화 절제", "후회 또는 이해", "현재 시선"],
  avoidRules: ["연대기 요약", "과도한 자기미화", "교훈 강요", "사실 없는 회상 추가"],
  minLength: 220,
};
