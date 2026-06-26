import type { RewriteMode } from "@/types/rewrite";
import { calculateHumanContribution } from "@/engines/rewrite/humanScoreEngine";
import { rewriteOfficeSentence } from "@/engines/office/officeRewriteEngine";
import { rewriteSentence as rewriteLiteraryFallback } from "@/engines/rewrite/rewriteEngine";
import { validateRewrite } from "@/engines/rewrite/validationEngine";
import { saveUserAnswers } from "@/repositories/answerRepository";
import { getDocumentAnalysis } from "@/repositories/documentRepository";
import { createRewriteLog } from "@/repositories/rewriteRepository";
import { getSentenceById, updateRewrittenText } from "@/repositories/sentenceRepository";

export async function saveSentenceAnswers(
  sentenceId: string,
  answers: { questionId?: string; answerText: string; inputType?: string }[],
) {
  return saveUserAnswers(sentenceId, answers);
}

export async function rewriteSentenceWithAnswers(sentenceId: string, mode: RewriteMode) {
  const sentence = await getSentenceById(sentenceId);
  if (!sentence) return null;

  const documentAnalysis = await getDocumentAnalysis(sentence.documentId);
  const rewrittenText = documentAnalysis?.document.transformMode === "OFFICE"
    ? rewriteOfficeSentence(sentence, mode)
    : rewriteLiteraryFallback(sentence, mode);
  const validation = validateRewrite(sentence.originalText, rewrittenText);
  const humanContributionScore = calculateHumanContribution(sentence);
  const status = validation.validationStatus === "PASS" ? "REWRITTEN" : "REVIEW_REQUIRED";
  const updated = await updateRewrittenText(sentenceId, rewrittenText, status);

  await createRewriteLog({
    sentenceId,
    beforeText: sentence.originalText,
    afterText: rewrittenText,
    rewriteReason: `${documentAnalysis?.document.transformMode ?? "LITERARY"}_${mode}`,
    meaningScore: validation.meaningScore,
    userInputReflectionScore: Math.min(95, humanContributionScore + 8),
    humanContributionScore,
    validationStatus: validation.validationStatus,
  });

  return {
    sentenceId,
    originalText: sentence.originalText,
    rewrittenText,
    scores: {
      meaningScore: validation.meaningScore,
      userInputReflectionScore: Math.min(95, humanContributionScore + 8),
      humanContributionScore,
    },
    validationStatus: validation.validationStatus,
    status: updated.status,
  };
}
