import { getLearningErrorDashboard } from "@/engines/learning/feedbackSignalAnalyzer";
import { jsonResponse } from "@/lib/jsonResponse";

export async function GET() {
  try {
    return jsonResponse(await getLearningErrorDashboard());
  } catch (error) {
    return jsonResponse({
      error: "learning dashboard failed",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
