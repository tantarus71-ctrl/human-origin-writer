import { prisma } from "@/lib/db";

export function listDatasetQuestions(recordId: string) {
  return prisma.datasetQuestion.findMany({
    where: { recordId },
    orderBy: { questionOrder: "asc" },
  });
}
