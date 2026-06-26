import { NextResponse } from "next/server";
import { answerSchema } from "@/lib/validators";
import { saveSentenceAnswers } from "@/services/sentenceService";

export async function POST(request: Request, context: { params: Promise<{ sentenceId: string }> }) {
  const { sentenceId } = await context.params;
  const json = await request.json();
  const parsed = answerSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "답변 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const result = await saveSentenceAnswers(sentenceId, parsed.data.answers);

  if (!result) {
    return NextResponse.json({ error: "문장을 찾을 수 없습니다." }, { status: 404 });
  }

  return NextResponse.json({
    sentenceId,
    status: result.status,
    savedAnswers: parsed.data.answers.length,
  });
}
