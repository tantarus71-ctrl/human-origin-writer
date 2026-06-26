import { prisma } from "@/lib/db";

export function listDatasetLabels(labelGroup?: string) {
  return prisma.datasetLabel.findMany({
    where: { labelGroup },
    orderBy: [{ labelGroup: "asc" }, { labelCode: "asc" }],
  });
}
