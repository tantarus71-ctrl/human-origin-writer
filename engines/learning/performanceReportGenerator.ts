import { prisma } from "@/lib/db";

function average(values: Array<number | null>) {
  const filtered = values.filter((value): value is number => typeof value === "number");
  if (!filtered.length) return null;
  return Math.round((filtered.reduce((sum, value) => sum + value, 0) / filtered.length) * 10) / 10;
}

export async function generateLearningPerformanceReport() {
  const rows = await prisma.$queryRaw<Array<{
    aiDetectingAfter: number | null;
    humanOriginAfter: number | null;
    meaningPreservationScore: number | null;
    genreCompletionScore: number | null;
    rewriteQualityScore: number | null;
    transformMode: string;
  }>>`
    SELECT s."aiDetectingAfter", s."humanOriginAfter", s."meaningPreservationScore",
      s."genreCompletionScore", s."rewriteQualityScore", l."transformMode"
    FROM "transformation_scores" s
    JOIN "transformation_logs" l ON l."id" = s."logId"
    ORDER BY s."createdAt" DESC
    LIMIT 1000
  `;
  const office = rows.filter((row) => row.transformMode === "OFFICE");
  const literary = rows.filter((row) => row.transformMode === "LITERARY");
  const summarize = (items: typeof rows) => ({
    count: items.length,
    aiDetectingAfterAvg: average(items.map((item) => item.aiDetectingAfter)),
    humanOriginAfterAvg: average(items.map((item) => item.humanOriginAfter)),
    meaningPreservationAvg: average(items.map((item) => item.meaningPreservationScore)),
    genreCompletionAvg: average(items.map((item) => item.genreCompletionScore)),
    rewriteQualityAvg: average(items.map((item) => item.rewriteQualityScore)),
  });
  return {
    total: summarize(rows),
    office: summarize(office),
    literary: summarize(literary),
    targets: {
      aiDetectingAfterAvg: "<= 40",
      humanOriginAfterAvg: ">= 80",
      meaningPreservationAvg: ">= 90",
      genreCompletionAvg: ">= 85",
    },
  };
}
