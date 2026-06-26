import { jsonResponse } from "@/lib/jsonResponse";
import { getDashboardAiPatternStats, recalculateDashboardAiPatternStats } from "@/repositories/dashboardAiPatternStatsRepository";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const stats = await getDashboardAiPatternStats(id) ?? await recalculateDashboardAiPatternStats(id);
  return jsonResponse({ stats });
}
