import { NextResponse } from "next/server";
import { analyzeLiteraryText } from "@/engines/literary/literaryAnalyzer";
import { analyzeFiction } from "@/engines/literary/fictionAnalyzer";
import { classifyLiteraryGenre } from "@/engines/literary/literaryGenreClassifier";
import { analyzeDocumentSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = analyzeDocumentSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "잘못된 요청입니다." }, { status: 400 });
  }

  const genre = classifyLiteraryGenre(parsed.data.documentType, parsed.data.text);
  const result = genre === "fiction" || genre === "short_fiction"
    ? analyzeFiction(parsed.data.text)
    : analyzeLiteraryText({ text: parsed.data.text, genre });

  return NextResponse.json(result);
}
