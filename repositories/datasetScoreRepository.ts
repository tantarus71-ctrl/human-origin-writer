import { prisma } from "@/lib/db";

export function getDatasetScore(recordId: string) {
  return prisma.datasetScore.findUnique({
    where: { recordId },
  });
}
