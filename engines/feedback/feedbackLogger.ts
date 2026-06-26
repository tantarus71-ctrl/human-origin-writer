import type { Prisma } from "@prisma/client";
import type {
  AnalyzeOrchestratorInput,
  ConsensusResult,
  ModelJudgeResult,
  RetrievedDatasetContext,
  RewriteValidateInput,
} from "@/engines/adapters/modelAdapter.types";
import { prisma } from "@/lib/db";

function toJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value ?? null)) as Prisma.InputJsonValue;
}

export async function logOrchestrationRun(input: {
  request: AnalyzeOrchestratorInput | RewriteValidateInput;
  inputText: string;
  userAnswers?: unknown;
  ruleResult?: ModelJudgeResult;
  retrievedContext?: RetrievedDatasetContext;
  chatgptResult?: ModelJudgeResult;
  geminiResult?: ModelJudgeResult;
  consensusResult: ConsensusResult | Record<string, unknown>;
  finalRewrite?: string;
  finalAction: string;
}) {
  return prisma.orchestrationRun.create({
    data: {
      transformMode: input.request.transformMode,
      documentType: input.request.documentType,
      targetTone: input.request.targetTone,
      datasetVersion: input.request.datasetVersion ?? "v1.0.0-mvp",
      mode: input.request.mode ?? "cost_optimized",
      inputText: input.inputText,
      userAnswers: input.userAnswers === undefined ? undefined : toJson(input.userAnswers),
      ruleResult: input.ruleResult ? toJson(input.ruleResult) : undefined,
      retrievedContext: input.retrievedContext ? toJson(input.retrievedContext) : undefined,
      chatgptResult: input.chatgptResult ? toJson(input.chatgptResult) : undefined,
      geminiResult: input.geminiResult ? toJson(input.geminiResult) : undefined,
      consensusResult: toJson(input.consensusResult),
      finalRewrite: input.finalRewrite,
      finalAction: input.finalAction,
    },
  });
}
