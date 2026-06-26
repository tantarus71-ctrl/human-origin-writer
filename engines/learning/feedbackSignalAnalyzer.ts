import { prisma } from "@/lib/db";

export async function getLearningErrorDashboard() {
  const [totalLogs, totalErrors, totalQueue, byMode, topErrors, queueByType] = await Promise.all([
    prisma.$queryRaw<Array<{ count: number }>>`SELECT COUNT(*)::int AS count FROM "transformation_logs"`,
    prisma.$queryRaw<Array<{ count: number }>>`SELECT COUNT(*)::int AS count FROM "error_notes"`,
    prisma.$queryRaw<Array<{ count: number }>>`SELECT COUNT(*)::int AS count FROM "dataset_improvement_queue"`,
    prisma.$queryRaw<Array<{ transformMode: string; count: number }>>`
      SELECT "transformMode", COUNT(*)::int AS count FROM "transformation_logs" GROUP BY "transformMode"
    `,
    prisma.$queryRaw<Array<{ errorType: string; errorGroup: string; count: number }>>`
      SELECT "errorType", "errorGroup", COUNT(*)::int AS count
      FROM "error_notes"
      GROUP BY "errorType", "errorGroup"
      ORDER BY count DESC
      LIMIT 10
    `,
    prisma.$queryRaw<Array<{ candidateType: string; count: number }>>`
      SELECT "candidateType", COUNT(*)::int AS count FROM "dataset_improvement_queue" GROUP BY "candidateType"
    `,
  ]);
  return {
    totalLogs: totalLogs[0]?.count ?? 0,
    totalErrors: totalErrors[0]?.count ?? 0,
    totalQueue: totalQueue[0]?.count ?? 0,
    byMode,
    topErrors,
    queueByType,
  };
}
