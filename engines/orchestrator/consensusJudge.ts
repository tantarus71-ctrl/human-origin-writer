import type { ConsensusResult, ModelJudgeResult } from "@/engines/adapters/modelAdapter.types";
import type { TransformMode } from "@/types/document";
import { decideFinalAction } from "./finalDecisionEngine";

function clamp(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function scoreDiff(results: ModelJudgeResult[]) {
  const scores = results.map((result) => result.score);
  return Math.max(...scores) - Math.min(...scores);
}

function mergeQuestions(results: ModelJudgeResult[]): ConsensusResult["finalQuestions"] {
  const sourceMap = new Map<string, ConsensusResult["finalQuestions"][number]>();

  for (const result of results) {
    for (const question of result.questions) {
      const key = `${question.inputType}:${question.questionText}`;
      const existing = sourceMap.get(key);
      if (existing) {
        existing.source = "both";
      } else {
        sourceMap.set(key, {
          ...question,
          source: result.model,
        });
      }
    }
  }

  return [...sourceMap.values()].slice(0, 8);
}

export function buildConsensus(input: {
  transformMode: TransformMode;
  ruleResult: ModelJudgeResult;
  chatgptResult?: ModelJudgeResult;
  geminiResult?: ModelJudgeResult;
  userInputReflectionScore?: number;
}): ConsensusResult {
  const results = [input.ruleResult, input.chatgptResult, input.geminiResult].filter(Boolean) as ModelJudgeResult[];
  const chatgptScore = input.chatgptResult?.score ?? input.ruleResult.score;
  const geminiScore = input.geminiResult?.score ?? chatgptScore;
  const userScore = input.userInputReflectionScore ?? input.chatgptResult?.validation?.userInputReflectionScore ?? 75;
  const finalScore = input.transformMode === "OFFICE"
    ? clamp(input.ruleResult.score * 0.25 + chatgptScore * 0.35 + geminiScore * 0.25 + userScore * 0.15)
    : clamp(input.ruleResult.score * 0.2 + chatgptScore * 0.35 + geminiScore * 0.3 + userScore * 0.15);
  const diff = scoreDiff(results);
  const conflictLevel = diff >= 25 ? "HIGH" : diff >= 12 ? "MEDIUM" : "LOW";
  const finalProblemTypes = [...new Set(results.flatMap((result) => result.problemTypes))];
  const meaningScore = input.geminiResult?.validation?.meaningPreservationScore
    ?? input.chatgptResult?.validation?.meaningPreservationScore
    ?? 90;
  const validation = input.geminiResult?.validation ?? input.chatgptResult?.validation;
  const confidence = clamp(
    (conflictLevel === "LOW" ? 30 : conflictLevel === "MEDIUM" ? 18 : 8)
    + Math.min(25, meaningScore * 0.25)
    + Math.min(20, userScore * 0.2)
    + Math.min(25, results.reduce((sum, result) => sum + result.confidence, 0) / Math.max(results.length, 1) * 0.25),
  );
  const action = decideFinalAction({
    finalScore,
    conflictLevel,
    meaningPreservationScore: meaningScore,
    userInputReflectionScore: userScore,
    unsupportedFactAdded: validation?.unsupportedFactAdded ?? false,
    overclaimAdded: validation?.overclaimAdded ?? false,
    geminiFailed: input.geminiResult ? (input.geminiResult.validation?.meaningPreservationScore ?? 100) < 85 : false,
  });

  return {
    finalScore,
    finalProblemTypes,
    finalQuestions: mergeQuestions(results),
    conflictLevel,
    confidence,
    action,
    reasoning: [
      `${input.transformMode} weighted score=${finalScore}.`,
      `Model score difference=${diff}, conflict=${conflictLevel}.`,
      `Meaning preservation=${meaningScore}, user reflection=${userScore}.`,
    ],
  };
}
