import type { ProblemType, SentenceScore } from "@/types/sentence";

export function classifyProblems(scores: SentenceScore): ProblemType[] {
  const problems: ProblemType[] = [];

  if (scores.genericnessScore >= 60) problems.push("GENERIC_EXPRESSION");
  if (scores.abstractionScore >= 60) problems.push("ABSTRACT_PHRASE");
  if (scores.specificityDeficitScore >= 60) problems.push("LACK_OF_SPECIFICITY");
  if (scores.evidenceDeficitScore >= 60) problems.push("LACK_OF_EVIDENCE");
  if (scores.exampleDeficitScore >= 60) problems.push("LACK_OF_EXAMPLE");
  if (scores.humanVoiceAbsenceScore >= 60) problems.push("WEAK_AUTHOR_VOICE");
  if (scores.formulaicEndingScore >= 60) problems.push("FORMULAIC_ENDING");
  if (scores.connectorRepetitionScore >= 60) problems.push("REPETITIVE_CONNECTOR");
  if (scores.semanticThinnessScore >= 60) problems.push("SEMANTIC_THINNESS");
  if (scores.redundancyScore >= 60) problems.push("REDUNDANT_MEANING");
  if (scores.overNeutralityScore >= 60) problems.push("OVER_NEUTRALITY");
  if (scores.toneMismatchScore >= 60) problems.push("TONE_MISMATCH");

  return problems;
}
