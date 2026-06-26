import type { HumanOriginSentence } from "@/types/sentence";
import { getRiskLevel } from "@/engines/analysis/scoreCalculator";
import { rewriteStrategyMap } from "@/engines/analysis/questionGenerator";
import { prisma } from "@/lib/db";

export async function upsertSentencePatternDiagnostic(sentence: HumanOriginSentence) {
  const primaryLabel = sentence.problems[0] ?? "NONE";
  const requiredInputTypes = sentence.questions.map((question) => question.inputType);
  const recommendedRewriteStrategies = sentence.problems.flatMap((problem) => rewriteStrategyMap[problem] ?? []);
  const riskLevel = getRiskLevel(sentence.aiPatternScore);

  await prisma.sentencePatternDiagnostic.deleteMany({
    where: { sentenceId: sentence.id },
  });

  return prisma.sentencePatternDiagnostic.create({
    data: {
      sentenceId: sentence.id,
      primaryLabel,
      secondaryLabels: sentence.problems.slice(1),
      aiPatternScore: sentence.aiPatternScore,
      editNecessityScore: sentence.editNecessityScore,
      riskLevel,
      diagnosisSummary: `${primaryLabel} 중심의 ${riskLevel} 문장입니다.`,
      requiredInputTypes,
      recommendedRewriteStrategies: [...new Set(recommendedRewriteStrategies)],
      dashboardFlags: {
        showOnHighRiskList: sentence.aiPatternScore >= 71,
        needsUserInput: sentence.questions.length > 0,
        needsCitation: sentence.problems.includes("CITATION_REQUIRED") || sentence.problems.includes("LACK_OF_EVIDENCE"),
        needsStyleFix: sentence.problems.includes("STYLE_SHIFT") || sentence.problems.includes("TONE_MISMATCH"),
      },
    },
  });
}

export function listHighRiskSentenceDiagnostics(documentId: string) {
  return prisma.sentencePatternDiagnostic.findMany({
    where: {
      sentence: { documentId },
      aiPatternScore: { gte: 71 },
    },
    include: { sentence: true },
    orderBy: { aiPatternScore: "desc" },
    take: 20,
  });
}
