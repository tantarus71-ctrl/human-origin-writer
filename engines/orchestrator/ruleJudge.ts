import type { AnalyzeOrchestratorInput, ModelJudgeResult } from "@/engines/adapters/modelAdapter.types";
import { analyzeByTransformMode } from "./transformOrchestrator";

export function runRuleJudge(input: AnalyzeOrchestratorInput): ModelJudgeResult {
  const analysis = analyzeByTransformMode({
    documentId: crypto.randomUUID(),
    text: input.text,
    documentType: input.documentType,
    transformMode: input.transformMode,
  });
  const sentences = analysis.sentences;
  const avgScore = Math.round(
    sentences.reduce((sum, sentence) => sum + sentence.aiPatternScore, 0) / Math.max(sentences.length, 1),
  );
  const problems = [...new Set(sentences.flatMap((sentence) => sentence.problems))];
  const questions = sentences.flatMap((sentence) => sentence.questions).slice(0, 6).map((question) => ({
    inputType: question.inputType,
    questionText: question.questionText,
  }));

  return {
    model: "rule",
    transformMode: analysis.transformMode,
    score: avgScore,
    problemTypes: problems,
    questions,
    confidence: Math.min(95, 45 + problems.length * 8 + Math.round(avgScore / 4)),
    notes: [
      `Rule Engine detected ${problems.length} problem type(s).`,
      avgScore >= 71 ? "High-risk sentence requires model review." : "Rule score is below high-risk threshold.",
    ],
  };
}

export function shouldCallChatGPT(ruleScore: number, mode: string) {
  if (mode === "quality_first" || mode === "literary_creation") return true;
  return ruleScore >= 51;
}

export function shouldCallGemini(ruleScore: number, mode: string) {
  if (mode === "quality_first" || mode === "literary_creation") return true;
  return ruleScore >= 71;
}
