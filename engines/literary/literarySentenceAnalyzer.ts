import type { DocumentType } from "@/types/document";
import type { HumanOriginSentence, SentenceScore } from "@/types/sentence";
import { classifyLiteraryGenre } from "./literaryGenreClassifier";
import { analyzeFiction } from "./fictionAnalyzer";
import { analyzeLiteraryText } from "./literaryAnalyzer";
import { detectPatterns } from "@/engines/analysis/patternDetector";

export function analyzeLiterarySentence(input: {
  documentId: string;
  paragraphIndex: number;
  sentenceIndex: number;
  text: string;
  documentType: DocumentType;
}): HumanOriginSentence {
  const genre = classifyLiteraryGenre(input.documentType, input.text);
  const analysis = genre === "fiction" || genre === "short_fiction" || genre === "short_story"
    ? analyzeFiction(input.text)
    : analyzeLiteraryText({ text: input.text, genre });

  const scores: SentenceScore = {
    genericnessScore: 100 - analysis.scores.genreFitScore,
    abstractionScore: analysis.problems.includes("ABSTRACT_EMOTION") ? 80 : 30,
    specificityDeficitScore: 100 - analysis.scores.imageryScore,
    evidenceDeficitScore: 100 - analysis.scores.sceneScore,
    humanVoiceAbsenceScore: 100 - analysis.scores.authorialVoiceScore,
    formulaicEndingScore: analysis.problems.includes("MORALIZING_ENDING") ? 80 : 25,
    exampleDeficitScore: analysis.problems.includes("NO_SCENE") ? 82 : 30,
    connectorRepetitionScore: 12,
    semanticThinnessScore: 100 - analysis.scores.emotionalSubtextScore,
    redundancyScore: 20,
    overNeutralityScore: analysis.scores.emotionalSubtextScore < 45 ? 65 : 18,
    toneMismatchScore: 100 - analysis.scores.genreFitScore,
  };

  const questions = analysis.questions.map((questionText, index) => ({
    id: `literary_question_${index + 1}`,
    questionText,
    inputType: index === 0 ? "CENTER_SCENE" as const : "EMOTIONAL_SUBTEXT" as const,
    isRequired: true,
  }));

  const now = new Date().toISOString();
  const patterns = detectPatterns(input.text, { includeLiterary: true });

  return {
    id: crypto.randomUUID(),
    documentId: input.documentId,
    paragraphIndex: input.paragraphIndex,
    sentenceIndex: input.sentenceIndex,
    originalText: input.text,
    aiPatternScore: Math.max(0, 100 - analysis.scores.literaryHumanScore),
    editNecessityScore: Math.max(15, 100 - analysis.scores.literaryHumanScore),
    status: "REQUIRES_INPUT",
    scores,
    patterns,
    problems: analysis.problems.includes("NO_SCENE") ? ["LACK_OF_EXAMPLE"] : ["WEAK_AUTHOR_VOICE"],
    questions,
    userInputs: [],
    createdAt: now,
    updatedAt: now,
  };
}
