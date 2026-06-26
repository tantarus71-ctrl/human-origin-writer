import type { RetrievedDatasetContext } from "@/engines/adapters/modelAdapter.types";

export function summarizeDatasetContext(context: RetrievedDatasetContext) {
  return {
    similarCount: context.similarAiSentences.length,
    rewriteCount: context.rewritePairs.length,
    questionCount: context.questionTemplates.length,
    failureCount: context.failureCases.length,
    validationCount: context.validationExamples.length,
    contextIds: [
      ...context.similarAiSentences.map((item) => item.id),
      ...context.rewritePairs.map((item) => item.id),
      ...context.failureCases.map((item) => item.id),
    ].slice(0, 20),
  };
}
