import { jsonResponse } from "@/lib/jsonResponse";
import { approveDatasetRecordForTraining } from "@/repositories/datasetImportRepository";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const record = await approveDatasetRecordForTraining(id);
  return jsonResponse({ record });
}
