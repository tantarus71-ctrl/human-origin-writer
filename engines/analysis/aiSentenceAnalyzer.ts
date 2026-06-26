import type { HumanOriginSentence } from "@/types/sentence";
import { calculateAiPatternScore, calculateEditNecessityScore, calculateSentenceScores } from "./scoreCalculator";
import { classifyProblems } from "./problemClassifier";
import { detectPatterns } from "./patternDetector";
import { generateQuestions } from "./questionGenerator";

export function analyzeSentence(input: {
  documentId: string;
  paragraphIndex: number;
  sentenceIndex: number;
  text: string;
}): HumanOriginSentence {
  const patterns = detectPatterns(input.text);
  const scores = calculateSentenceScores(input.text, patterns.length);
  const problems = classifyProblems(scores);
  const questions = generateQuestions(problems);
  const aiPatternScore = calculateAiPatternScore(scores);
  const editNecessityScore = calculateEditNecessityScore(scores);
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    documentId: input.documentId,
    paragraphIndex: input.paragraphIndex,
    sentenceIndex: input.sentenceIndex,
    originalText: input.text,
    aiPatternScore,
    editNecessityScore,
    status: questions.length ? "REQUIRES_INPUT" : "OPTIONAL_EDIT",
    scores,
    patterns,
    problems,
    questions,
    userInputs: [],
    createdAt: now,
    updatedAt: now,
  };
}
