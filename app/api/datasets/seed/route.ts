import { datasetSeedRecords } from "@/data/datasetSeedRecords";
import { jsonResponse } from "@/lib/jsonResponse";
import { createDatasetRecord, getDatasetRecordById } from "@/repositories/datasetRepository";

export async function POST() {
  const results = [];

  for (const seed of datasetSeedRecords) {
    const existing = seed.id ? await getDatasetRecordById(seed.id) : null;
    if (existing) {
      results.push({ id: existing.id, status: "skipped" });
      continue;
    }

    const created = await createDatasetRecord(seed);
    results.push({ id: created?.id, status: "created" });
  }

  return jsonResponse({
    inserted: results.filter((result) => result.status === "created").length,
    skipped: results.filter((result) => result.status === "skipped").length,
    results,
  });
}
