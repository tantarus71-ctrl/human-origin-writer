import { aiPatternLabels, aiPatternRules } from "@/data/aiPatternSeed";
import { prisma } from "@/lib/db";

export function listAiPatternLabels() {
  return prisma.aiPatternLabel.findMany({
    where: { isActive: true },
    include: { rules: true },
    orderBy: [{ level: "asc" }, { labelCode: "asc" }],
  });
}

export function getAiPatternLabel(labelCode: string) {
  return prisma.aiPatternLabel.findUnique({
    where: { labelCode },
    include: { rules: true },
  });
}

export async function seedAiPatternLabels() {
  for (const label of aiPatternLabels) {
    const [
      labelCode,
      labelNameKo,
      labelNameEn,
      level,
      category,
      description,
      detectionGoal,
      defaultWeight,
      defaultThreshold,
      dashboardColor,
    ] = label;

    await prisma.aiPatternLabel.upsert({
      where: { labelCode },
      update: { labelNameKo, labelNameEn, level, category, description, detectionGoal, defaultWeight, defaultThreshold, dashboardColor, isActive: true },
      create: { labelCode, labelNameKo, labelNameEn, level, category, description, detectionGoal, defaultWeight, defaultThreshold, dashboardColor },
    });
  }

  for (const rule of aiPatternRules) {
    const [labelCode, ruleType, patternText, severity, matchMethod, humanizeHint] = rule;
    const existing = await prisma.aiPatternRule.findFirst({ where: { labelCode, ruleType, patternText } });
    if (existing) continue;
    await prisma.aiPatternRule.create({
      data: { labelCode, ruleType, patternText, severity, matchMethod, humanizeHint },
    });
  }

  return {
    labels: await prisma.aiPatternLabel.count(),
    rules: await prisma.aiPatternRule.count(),
  };
}
