import { NextResponse } from "next/server";
import { rewriteSchema } from "@/lib/validators";
import { rewriteSentenceWithAnswers } from "@/services/sentenceService";

export async function POST(request: Request, context: { params: Promise<{ sentenceId: string }> }) {
  const { sentenceId } = await context.params;
  const json = await request.json();
  const parsed = rewriteSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "재작성 옵션이 올바르지 않습니다." }, { status: 400 });
  }

  const result = await rewriteSentenceWithAnswers(sentenceId, parsed.data.mode);

  if (!result) {
    return NextResponse.json({ error: "문장을 찾을 수 없습니다." }, { status: 404 });
  }

  return NextResponse.json(result);
}
