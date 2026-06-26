import { generateLearningPerformanceReport } from "@/engines/learning/performanceReportGenerator";
import { jsonResponse } from "@/lib/jsonResponse";

export async function GET() {
  try {
    return jsonResponse(await generateLearningPerformanceReport());
  } catch (error) {
    return jsonResponse({
      error: "learning performance report failed",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
