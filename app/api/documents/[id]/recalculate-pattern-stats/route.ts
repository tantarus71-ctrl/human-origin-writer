import { jsonResponse } from "@/lib/jsonResponse";
import { recalculateDashboardAiPatternStats } from "@/repositories/dashboardAiPatternStatsRepository";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const stats = await recalculateDashboardAiPatternStats(id);
  return jsonResponse({ stats });
}
