import { prisma } from "@/lib/db";

export function listDatasetRewrites(recordId: string) {
  return prisma.datasetRewrite.findMany({
    where: { recordId },
    orderBy: { createdAt: "asc" },
  });
}
