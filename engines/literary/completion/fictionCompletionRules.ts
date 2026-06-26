import type { GenreFormatProfile } from "./genreCompletionTypes";

export const fictionCompletionProfile: GenreFormatProfile = {
  genreKey: "fiction",
  transformMode: "LITERARY",
  formatName: "소설",
  purpose: "인물, 욕망, 갈등, 장면 전환을 통해 서사를 만든다.",
  requiredStructures: ["인물", "상황", "욕망 또는 결핍", "갈등", "행동", "장면적 결말"],
  requiredTechniques: ["보여주기", "대사 또는 몸짓", "시점 일관성", "갈등의 압력", "장면 단위 전개"],
  avoidRules: ["줄거리 설명만 나열", "인물 없는 묘사", "갈등 없는 감상", "해설 과다"],
  minLength: 250,
};
