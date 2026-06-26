import { jsonResponse } from "@/lib/jsonResponse";
import { getDatasetImportBatch } from "@/repositories/datasetImportRepository";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const batch = await getDatasetImportBatch(id);

  if (!batch) {
    return jsonResponse({ error: "Import batch를 찾을 수 없습니다." }, { status: 404 });
  }

  return jsonResponse({ batch });
}
