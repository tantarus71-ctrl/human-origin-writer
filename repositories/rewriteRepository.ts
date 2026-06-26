import { prisma } from "@/lib/db";

export async function createRewriteLog(input: {
  sentenceId: string;
  beforeText: string;
  afterText: string;
  rewriteReason?: string;
  meaningScore?: number;
  userInputReflectionScore?: number;
  humanContributionScore?: number;
  validationStatus: string;
}) {
  return prisma.rewriteLog.create({ data: input });
}

export async function getLatestRewriteLog(sentenceId: string) {
  return prisma.rewriteLog.findFirst({
    where: { sentenceId },
    orderBy: { createdAt: "desc" },
  });
}
