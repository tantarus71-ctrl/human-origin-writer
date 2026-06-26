import { jsonResponse } from "@/lib/jsonResponse";
import { listDatasetImportBatches } from "@/repositories/datasetImportRepository";

export async function GET() {
  const batches = await listDatasetImportBatches();
  return jsonResponse({ batches });
}
