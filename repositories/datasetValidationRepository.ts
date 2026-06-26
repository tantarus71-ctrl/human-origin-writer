import { prisma } from "@/lib/db";

export function getDatasetValidation(recordId: string) {
  return prisma.datasetValidation.findUnique({
    where: { recordId },
  });
}
