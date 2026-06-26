import { jsonResponse } from "@/lib/jsonResponse";
import { seedAiPatternLabels } from "@/repositories/aiPatternLabelRepository";

export async function POST() {
  const result = await seedAiPatternLabels();
  return jsonResponse(result);
}
