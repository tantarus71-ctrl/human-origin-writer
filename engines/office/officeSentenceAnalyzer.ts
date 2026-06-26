import type { HumanOriginSentence } from "@/types/sentence";
import { classifyProblems } from "@/engines/analysis/problemClassifier";
import { calculateOfficeAiPatternScore, calculateOfficeEditNecessityScore, calculateOfficeSentenceScores } from "./officeScoreCalculator";
import { detectOfficePatterns } from "./officePatternDetector";
import { generateOfficeQuestions } from "./officeQuestionGenerator";

export function analyzeOfficeSentence(input: {
  documentId: string;
  paragraphIndex: number;
  sentenceIndex: number;
  text: string;
}): HumanOriginSentence {
  const patterns = detectOfficePatterns(input.text);
  const scores = calculateOfficeSentenceScores(input.text, patterns.length);
  const problems = classifyProblems(scores);
  const questions = generateOfficeQuestions();
  const aiPatternScore = calculateOfficeAiPatternScore(scores);
  const editNecessityScore = calculateOfficeEditNecessityScore(scores);
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    documentId: input.documentId,
    paragraphIndex: input.paragraphIndex,
    sentenceIndex: input.sentenceIndex,
    originalText: input.text,
    aiPatternScore,
    editNecessityScore,
    status: "REQUIRES_INPUT",
    scores,
    patterns,
    problems,
    questions,
    userInputs: [],
    createdAt: now,
    updatedAt: now,
  };
}
