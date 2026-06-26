import { z } from "zod";
import { jsonResponse } from "@/lib/jsonResponse";
import { bulkApproveDatasetRecords } from "@/repositories/datasetImportRepository";

const schema = z.object({
  ids: z.array(z.string()).min(1),
});

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    return jsonResponse({ error: "승인할 데이터셋 id 목록이 필요합니다." }, { status: 400 });
  }

  const result = await bulkApproveDatasetRecords(parsed.data.ids);
  return jsonResponse({ updated: result.count });
}
