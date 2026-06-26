import { prisma } from "@/lib/db";

export async function saveModelRun(input: {
  documentId?: string;
  sentenceId?: string;
  modelName: string;
  provider: string;
  inputContext?: unknown;
  outputJson?: unknown;
  latencyMs?: number;
  tokenUsage?: unknown;
  status?: string;
}) {
  return prisma.modelRun.create({
    data: {
      ...input,
      inputContext: input.inputContext ?? undefined,
      outputJson: input.outputJson ?? undefined,
      tokenUsage: input.tokenUsage ?? undefined,
    },
  });
}
