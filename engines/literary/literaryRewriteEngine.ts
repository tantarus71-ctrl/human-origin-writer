import type { LiteraryGenre } from "@/types/literary";

export function buildLiteraryRewritePrompt(input: {
  genre: LiteraryGenre;
  originalText: string;
  userImages: string[];
}) {
  return {
    task: "literary_human_origin_rewrite",
    genre: input.genre,
    principles: [
      "감정 설명은 사물, 행동, 장면으로 바꾼다.",
      "문학 흉내보다 작성자의 기억과 시선을 우선한다.",
      "독자가 해석할 여백을 남긴다.",
    ],
    originalText: input.originalText,
    userImages: input.userImages,
  };
}
