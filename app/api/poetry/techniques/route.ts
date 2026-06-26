import { prisma } from "@/lib/db";
import { jsonResponse } from "@/lib/jsonResponse";
import { summarizePoetryTechniques } from "@/engines/poetry/poetryTechniqueReference";

export async function GET() {
  try {
    const rows = await prisma.$queryRaw`
      SELECT
        "id",
        "key",
        "nameKo",
        "category",
        "description",
        "promptRule",
        "examples",
        "weight",
        "isActive",
        "createdAt",
        "updatedAt"
      FROM "poetry_techniques"
      WHERE "isActive" = true
      ORDER BY "weight" DESC, "key" ASC
    `;

    return jsonResponse({
      count: Array.isArray(rows) ? rows.length : 0,
      techniques: rows,
      localFallback: summarizePoetryTechniques(),
    });
  } catch (error) {
    return jsonResponse({
      error: "시 기법 데이터 조회 중 오류가 발생했습니다.",
      detail: error instanceof Error ? error.message : String(error),
      localFallback: summarizePoetryTechniques(),
    }, { status: 500 });
  }
}
