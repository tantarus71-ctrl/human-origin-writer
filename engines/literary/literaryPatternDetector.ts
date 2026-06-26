import type { LiteraryProblemLabel } from "@/types/literary";

const abstractEmotionWords = ["슬픔", "외로움", "그리움", "사랑", "상실", "희망", "고통"];
const clicheMetaphors = ["별처럼", "꽃처럼", "바다처럼", "빛과 어둠", "마음의 문"];
const moralizingEndings = ["깨닫게 되었다", "성장하게 된다", "중요한 경험이다", "소중함을 알았다"];

export function detectLiteraryProblems(text: string): LiteraryProblemLabel[] {
  const problems = new Set<LiteraryProblemLabel>();

  if (abstractEmotionWords.some((word) => text.includes(word))) problems.add("ABSTRACT_EMOTION");
  if (/(느꼈다|생각했다|서운했다|행복했다|슬펐다)/.test(text)) problems.add("DIRECT_EMOTION_EXPLANATION");
  if (clicheMetaphors.some((phrase) => text.includes(phrase))) problems.add("CLICHE_METAPHOR");
  if (moralizingEndings.some((phrase) => text.includes(phrase))) problems.add("MORALIZING_ENDING");
  if (!/(창문|컵|문|방|거리|식탁|손|빛|소리|냄새|비|의자|얼굴)/.test(text)) problems.add("NO_SCENE");
  if (text.length > 80 && !/[“"].+[”"]/.test(text)) problems.add("NO_INTERPRETIVE_SPACE");
  if (/(항상|모두|완전히|아름다운|찬란한)/.test(text)) problems.add("OVERLY_PRETTY_LANGUAGE");

  return Array.from(problems);
}
