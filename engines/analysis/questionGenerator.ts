import type { InputType, ProblemType, Question } from "@/types/sentence";

export const rewriteStrategyMap: Partial<Record<ProblemType, string[]>> = {
  GENERIC_EXPRESSION: ["ADD_CONCRETE_DOMAIN", "ADD_REAL_EXAMPLE", "ADD_PRACTICAL_CONTEXT"],
  ABSTRACT_PHRASE: ["REDUCE_ABSTRACT_TERMS", "ADD_SPECIFIC_TASK", "ADD_CAUSE_EFFECT"],
  LACK_OF_SPECIFICITY: ["ADD_CONCRETE_DOMAIN", "ADD_REAL_EXAMPLE", "ADD_EXECUTION_STEP"],
  LACK_OF_EVIDENCE: ["ADD_EVIDENCE", "ADD_CAUSE_EFFECT", "SOFTEN_OVERCLAIM"],
  LACK_OF_EXAMPLE: ["ADD_REAL_EXAMPLE", "ADD_READER_CONTEXT", "ADD_PRACTICAL_CONTEXT"],
  WEAK_AUTHOR_VOICE: ["ADD_AUTHOR_JUDGMENT", "ADD_LIMITATION", "ADD_DECISION_POINT"],
  FORMULAIC_ENDING: ["REDUCE_FORMULAIC_ENDING", "ADD_EXECUTION_STEP", "MAKE_TONE_NATURAL"],
  REPETITIVE_CONNECTOR: ["VARY_SENTENCE_RHYTHM", "CONNECT_CONTEXT", "REMOVE_UNNECESSARY_CONNECTOR"],
  SEMANTIC_THINNESS: ["COMPRESS_SENTENCE", "REMOVE_REDUNDANCY", "ADD_SPECIFIC_INFORMATION"],
  REDUNDANT_MEANING: ["REMOVE_REDUNDANCY", "COMPRESS_SENTENCE", "MAKE_SENTENCE_DIRECT"],
  OVER_NEUTRALITY: ["ADD_AUTHOR_JUDGMENT", "ADD_DECISION_POINT", "ADD_LIMITATION"],
  CLAIM_OVERREACH: ["SOFTEN_OVERCLAIM", "ADD_EVIDENCE", "ADD_CONDITION"],
  CITATION_REQUIRED: ["ADD_CITATION", "SOFTEN_UNVERIFIED_CLAIM", "MARK_AS_NEEDS_SOURCE"],
  TONE_MISMATCH: ["MAKE_TONE_NATURAL", "ADJUST_DOCUMENT_TYPE_TONE", "READER_CONTEXT"],
  CONTEXT_DISCONNECT: ["CONNECT_CONTEXT", "ADD_TRANSITION_REASON", "REORDER_SENTENCE"],
  STYLE_SHIFT: ["MATCH_DOCUMENT_STYLE", "SMOOTH_STYLE_SHIFT", "VARY_SENTENCE_RHYTHM"],
};

const questionMap: Record<ProblemType, { inputType: InputType; questionText: string }> = {
  GENERIC_EXPRESSION: {
    inputType: "SPECIFIC_DOMAIN",
    questionText: "이 문장에서 말하는 대상, 산업, 업무, 상황은 구체적으로 무엇입니까?",
  },
  ABSTRACT_PHRASE: {
    inputType: "REAL_EXAMPLE",
    questionText: "이 추상 표현을 실제 업무나 행동으로 바꾸면 무엇입니까?",
  },
  LACK_OF_SPECIFICITY: {
    inputType: "SPECIFIC_DOMAIN",
    questionText: "누가, 어디서, 무엇을, 어떻게 하는지 구체적으로 적어주세요.",
  },
  LACK_OF_EVIDENCE: {
    inputType: "EVIDENCE",
    questionText: "이 주장을 뒷받침할 근거, 경험, 수치, 비교 중 하나를 적어주세요.",
  },
  LACK_OF_EXAMPLE: {
    inputType: "REAL_EXAMPLE",
    questionText: "독자가 바로 이해할 수 있는 실제 예시나 적용 장면을 하나 적어주세요.",
  },
  WEAK_AUTHOR_VOICE: {
    inputType: "AUTHOR_OPINION",
    questionText: "이 문장에서 본인이 강조하고 싶은 판단이나 관점은 무엇입니까?",
  },
  FORMULAIC_ENDING: {
    inputType: "EXECUTION_STEP",
    questionText: "막연한 결론 대신, 가장 먼저 해야 할 일은 무엇입니까?",
  },
  REPETITIVE_CONNECTOR: {
    inputType: "TONE_PREFERENCE",
    questionText: "앞뒤 문장을 더 자연스럽게 연결하려면 어떤 흐름이 좋습니까?",
  },
  SEMANTIC_THINNESS: {
    inputType: "REAL_EXAMPLE",
    questionText: "이 문장에 꼭 남겨야 할 핵심 정보는 무엇입니까?",
  },
  REDUNDANT_MEANING: {
    inputType: "CLAIM_LIMITATION",
    questionText: "반복되는 의미 중 반드시 남겨야 할 표현은 무엇입니까?",
  },
  OVER_NEUTRALITY: {
    inputType: "AUTHOR_OPINION",
    questionText: "작성자의 최종 입장이나 우선순위는 무엇입니까?",
  },
  TONE_MISMATCH: {
    inputType: "TONE_PREFERENCE",
    questionText: "이 문서는 누구에게 보여줄 문서이며, 어떤 말투가 적절합니까?",
  },
  CLAIM_OVERREACH: {
    inputType: "CLAIM_LIMITATION",
    questionText: "이 주장은 어느 범위까지로 제한해야 안전합니까?",
  },
  CITATION_REQUIRED: {
    inputType: "EVIDENCE",
    questionText: "이 주장에 연결할 출처나 자료가 있습니까? 없다면 표현을 완화할까요?",
  },
  CONTEXT_DISCONNECT: {
    inputType: "REAL_EXAMPLE",
    questionText: "이 문장은 앞 문장과 어떻게 이어집니까?",
  },
  STYLE_SHIFT: {
    inputType: "TONE_PREFERENCE",
    questionText: "앞뒤 문단과 같은 톤으로 맞추려면 어떤 느낌이어야 합니까?",
  },
};

export function generateQuestions(problems: ProblemType[]): Question[] {
  return problems.slice(0, 3).map((problem, index) => ({
    id: `question_${index + 1}`,
    ...questionMap[problem],
    isRequired: true,
  }));
}
