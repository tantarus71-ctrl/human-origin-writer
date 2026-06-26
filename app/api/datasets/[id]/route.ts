import { jsonResponse } from "@/lib/jsonResponse";
import { getDatasetRecordById } from "@/repositories/datasetRepository";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const record = await getDatasetRecordById(id);

  if (!record) {
    return jsonResponse({ error: "데이터셋 레코드를 찾을 수 없습니다." }, { status: 404 });
  }

  return jsonResponse({ record });
}
