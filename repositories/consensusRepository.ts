import { prisma } from "@/lib/db";

export async function saveConsensusLog(input: {
  sentenceId: string;
  chatgptResult?: unknown;
  geminiResult?: unknown;
  finalResult?: unknown;
  conflictLevel?: string;
  confidence?: number;
  finalAction?: string;
}) {
  return prisma.consensusLog.create({
    data: {
      ...input,
      chatgptResult: input.chatgptResult ?? undefined,
      geminiResult: input.geminiResult ?? undefined,
      finalResult: input.finalResult ?? undefined,
    },
  });
}
