import type { Question } from "@/types/sentence";

const officeQuestions: Omit<Question, "id" | "isRequired">[] = [
  {
    inputType: "SPECIFIC_DOMAIN",
    questionText: "이 문장에서 말하는 대상은 구체적으로 무엇입니까?",
  },
  {
    inputType: "REAL_EXAMPLE",
    questionText: "실제 사례나 상황을 하나 적어주세요.",
  },
  {
    inputType: "EVIDENCE",
    questionText: "이 주장을 뒷받침할 근거는 무엇입니까?",
  },
  {
    inputType: "EXECUTION_STEP",
    questionText: "독자가 바로 실행할 수 있는 다음 행동은 무엇입니까?",
  },
];

export function generateOfficeQuestions(): Question[] {
  return officeQuestions.map((question, index) => ({
    id: `office_question_${index + 1}`,
    ...question,
    isRequired: true,
  }));
}
