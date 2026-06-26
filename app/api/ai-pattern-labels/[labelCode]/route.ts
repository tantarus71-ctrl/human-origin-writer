import { jsonResponse } from "@/lib/jsonResponse";
import { getAiPatternLabel } from "@/repositories/aiPatternLabelRepository";

export async function GET(_request: Request, context: { params: Promise<{ labelCode: string }> }) {
  const { labelCode } = await context.params;
  const label = await getAiPatternLabel(labelCode);

  if (!label) {
    return jsonResponse({ error: "AI 패턴 라벨을 찾을 수 없습니다." }, { status: 404 });
  }

  return jsonResponse({ label });
}
