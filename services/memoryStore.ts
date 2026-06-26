import type { AnalysisResult, AnalysisSummary } from "@/types/analysis";
import type { HumanOriginDocument } from "@/types/document";
import type { HumanOriginSentence, UserInput } from "@/types/sentence";

const documents = new Map<string, HumanOriginDocument>();
const sentences = new Map<string, HumanOriginSentence>();

export function saveAnalysis(document: HumanOriginDocument, analyzedSentences: HumanOriginSentence[]) {
  documents.set(document.id, document);
  analyzedSentences.forEach((sentence) => sentences.set(sentence.id, sentence));
}

export function getDocument(documentId: string) {
  return documents.get(documentId);
}

export function getSentence(sentenceId: string) {
  return sentences.get(sentenceId);
}

export function updateDocument(document: HumanOriginDocument) {
  documents.set(document.id, { ...document, updatedAt: new Date().toISOString() });
}

export function updateSentence(sentence: HumanOriginSentence) {
  sentences.set(sentence.id, { ...sentence, updatedAt: new Date().toISOString() });
}

export function getSentencesByDocument(documentId: string) {
  return Array.from(sentences.values()).filter((sentence) => sentence.documentId === documentId);
}

export function addUserInputs(sentenceId: string, inputs: Omit<UserInput, "id" | "sentenceId" | "createdAt">[]) {
  const sentence = getSentence(sentenceId);
  if (!sentence) return null;

  const now = new Date().toISOString();
  const userInputs = inputs.map((input) => ({
    ...input,
    id: crypto.randomUUID(),
    sentenceId,
    createdAt: now,
  }));

  const updated = {
    ...sentence,
    userInputs: [...sentence.userInputs, ...userInputs],
    status: "ANSWERED" as const,
    updatedAt: now,
  };

  updateSentence(updated);
  return updated;
}

export function summarize(documentId: string): AnalysisSummary {
  const rows = getSentencesByDocument(documentId);
  const requiredQuestions = rows.flatMap((sentence) => sentence.questions.filter((question) => question.isRequired));
  const answeredQuestionIds = new Set(rows.flatMap((sentence) => sentence.userInputs.map((input) => input.questionId)));

  return {
    totalSentences: rows.length,
    highRiskSentences: rows.filter((sentence) => sentence.aiPatternScore >= 70).length,
    requiredInputs: requiredQuestions.length,
    completedInputs: requiredQuestions.filter((question) => answeredQuestionIds.has(question.id)).length,
  };
}

export function getAnalysisResult(documentId: string): AnalysisResult | null {
  const document = getDocument(documentId);
  if (!document) return null;

  return {
    document,
    summary: summarize(documentId),
    sentences: getSentencesByDocument(documentId),
  };
}
