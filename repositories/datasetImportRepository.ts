import { prisma } from "@/lib/db";

export function listDatasetImportBatches() {
  return prisma.datasetImportBatch.findMany({
    orderBy: { startedAt: "desc" },
    include: { _count: { select: { errors: true } } },
  });
}

export function getDatasetImportBatch(id: string) {
  return prisma.datasetImportBatch.findUnique({
    where: { id },
    include: { errors: { orderBy: { createdAt: "desc" }, take: 100 } },
  });
}

export function listDatasetImportErrors(limit = 100) {
  return prisma.datasetImportError.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export function approveDatasetRecordForTraining(id: string) {
  return prisma.datasetRecord.update({
    where: { id },
    data: { approvedForTraining: true },
  });
}

export function bulkApproveDatasetRecords(ids: string[]) {
  return prisma.datasetRecord.updateMany({
    where: { id: { in: ids } },
    data: { approvedForTraining: true },
  });
}
