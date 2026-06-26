export type SentenceStatus =
  | "OPTIONAL_EDIT"
  | "REQUIRES_INPUT"
  | "ANSWERED"
  | "REWRITTEN"
  | "VALIDATED"
  | "APPROVED"
  | "REVIEW_REQUIRED";

export type ProblemType =
  | "GENERIC_EXPRESSION"
  | "ABSTRACT_PHRASE"
  | "LACK_OF_SPECIFICITY"
  | "LACK_OF_EVIDENCE"
  | "LACK_OF_EXAMPLE"
  | "WEAK_AUTHOR_VOICE"
  | "FORMULAIC_ENDING"
  | "REPETITIVE_CONNECTOR"
  | "SEMANTIC_THINNESS"
  | "REDUNDANT_MEANING"
  | "OVER_NEUTRALITY"
  | "TONE_MISMATCH"
  | "CLAIM_OVERREACH"
  | "CITATION_REQUIRED"
  | "CONTEXT_DISCONNECT"
  | "STYLE_SHIFT";

export type InputType =
  | "SPECIFIC_DOMAIN"
  | "REAL_EXAMPLE"
  | "AUTHOR_OPINION"
  | "EVIDENCE"
  | "NUMERICAL_DATA"
  | "TARGET_READER"
  | "TONE_PREFERENCE"
  | "CLAIM_LIMITATION"
  | "EXECUTION_STEP"
  | "BUSINESS_IMPACT"
  | "ACTION_ITEM"
  | "SCENE_DETAIL"
  | "SENSORY_DETAIL"
  | "INNER_CHANGE"
  | "DECISION"
  | "OWNER"
  | "DEADLINE"
  | "CENTER_SCENE"
  | "EMOTIONAL_SUBTEXT"
  | "SYMBOLIC_OBJECT"
  | "ENDING_RESONANCE"
  | "CLICHE_AVOIDANCE"
  | "CHARACTER_DESIRE"
  | "CONFLICT_SOURCE"
  | "CHARACTER_ACTION"
  | "UNSAID_EMOTION";

export type SentenceScore = {
  genericnessScore: number;
  abstractionScore: number;
  specificityDeficitScore: number;
  evidenceDeficitScore: number;
  humanVoiceAbsenceScore: number;
  formulaicEndingScore: number;
  exampleDeficitScore: number;
  connectorRepetitionScore: number;
  semanticThinnessScore: number;
  redundancyScore: number;
  overNeutralityScore: number;
  toneMismatchScore: number;
};

export type DetectedPattern = {
  id: string;
  patternType: string;
  matchedText: string;
  severity: number;
  startOffset: number;
  endOffset: number;
};

export type Question = {
  id: string;
  questionText: string;
  inputType: InputType;
  isRequired: boolean;
};

export type UserInput = {
  id: string;
  sentenceId: string;
  questionId?: string;
  answerText: string;
  inputType: InputType;
  createdAt: string;
};

export type HumanOriginSentence = {
  id: string;
  documentId: string;
  paragraphIndex: number;
  sentenceIndex: number;
  originalText: string;
  rewrittenText?: string;
  aiPatternScore: number;
  editNecessityScore: number;
  status: SentenceStatus;
  scores: SentenceScore;
  patterns: DetectedPattern[];
  problems: ProblemType[];
  questions: Question[];
  userInputs: UserInput[];
  createdAt: string;
  updatedAt: string;
};
