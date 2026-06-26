import { prisma } from "@/lib/db";

export function listAiPatternRules(labelCode?: string) {
  return prisma.aiPatternRule.findMany({
    where: { labelCode, isActive: true },
    orderBy: [{ labelCode: "asc" }, { ruleType: "asc" }],
  });
}
