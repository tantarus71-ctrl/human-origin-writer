import { jsonResponse } from "@/lib/jsonResponse";
import { listAiPatternLabels } from "@/repositories/aiPatternLabelRepository";

export async function GET() {
  const labels = await listAiPatternLabels();
  return jsonResponse({ labels });
}
