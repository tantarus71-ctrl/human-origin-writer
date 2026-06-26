import { z } from "zod";
import { buildBusinessPlanDatasetHub } from "@/engines/business-plan/businessPlanDatasetHub";
import { jsonResponse } from "@/lib/jsonResponse";

const schema = z.object({
  text: z.string().min(1),
  region: z.string().optional(),
  targetLength: z.number().int().min(50).max(20000).optional(),
  userAnswers: z.array(z.object({
    inputType: z.string(),
    answer: z.string(),
  })).default([]),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = schema.safeParse(json);

    if (!parsed.success) {
      return jsonResponse({ error: parsed.error.issues[0]?.message ?? "요청 형식이 올바르지 않습니다." }, { status: 400 });
    }

    const result = await buildBusinessPlanDatasetHub(parsed.data);
    return jsonResponse(result);
  } catch (error) {
    return jsonResponse({
      error: "사업계획서 Dataset Hub 생성 중 오류가 발생했습니다.",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
