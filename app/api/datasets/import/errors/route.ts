import { jsonResponse } from "@/lib/jsonResponse";
import { listDatasetImportErrors } from "@/repositories/datasetImportRepository";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.has("limit") ? Number(searchParams.get("limit")) : 100;
  const errors = await listDatasetImportErrors(limit);
  return jsonResponse({ errors });
}
