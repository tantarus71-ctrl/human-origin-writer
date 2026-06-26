import { jsonResponse } from "@/lib/jsonResponse";
import { getDatasetStats } from "@/repositories/datasetRepository";

export async function GET() {
  const stats = await getDatasetStats();
  return jsonResponse({ stats });
}
