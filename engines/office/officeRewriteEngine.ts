import type { HumanOriginSentence } from "@/types/sentence";
import type { RewriteMode } from "@/types/rewrite";

export function buildOfficeRewritePrompt(sentence: HumanOriginSentence) {
  return {
    role: "business_document_editor",
    goal: "AI 초안을 명확하고 구체적인 사무적 문장으로 재작성한다.",
    rules: [
      "원문의 의미를 유지한다.",
      "사용자 답변을 반드시 반영한다.",
      "근거 없는 사실을 추가하지 않는다.",
      "숫자와 고유명사는 바꾸지 않는다.",
      "추상어를 업무, 행동, 결과 중심으로 바꾼다.",
    ],
    sentence,
  };
}

export function rewriteOfficeSentence(sentence: HumanOriginSentence, mode: RewriteMode = "balanced") {
  const answers = sentence.userInputs.map((input) => input.answerText).filter(Boolean);
  if (!answers.length) return sentence.originalText;
  const actionHint = mode === "minimal" ? "" : " 이를 바탕으로 실행 우선순위와 근거를 함께 정리하는 것이 좋다.";

  return `${sentence.originalText.replace(/다양한|중요한 역할을 하며|기여할 수 있다/g, "").trim()} 구체적으로는 ${answers.join(" ")}${actionHint}`
    .replace(/\s+/g, " ")
    .trim();
}
