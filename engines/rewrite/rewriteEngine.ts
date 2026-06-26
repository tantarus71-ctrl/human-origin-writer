import type { HumanOriginSentence } from "@/types/sentence";
import type { RewriteMode } from "@/types/rewrite";

export function rewriteSentence(sentence: HumanOriginSentence, mode: RewriteMode = "balanced") {
  const answers = sentence.userInputs.map((input) => input.answerText).filter(Boolean);
  const answerText = answers.join(" ");

  if (!answerText) {
    return sentence.originalText;
  }

  const prefix =
    mode === "minimal"
      ? sentence.originalText
      : sentence.originalText.replace(/다양한|중요한 역할을 한다|중요하다|필수적이다/g, "").trim();

  return `${prefix} 구체적으로는 ${answerText}`.replace(/\s+/g, " ").trim();
}
