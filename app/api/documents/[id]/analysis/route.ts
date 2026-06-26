import { NextResponse } from "next/server";
import { getDocumentAnalysis } from "@/services/documentService";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const result = await getDocumentAnalysis(id);

  if (!result) {
    return NextResponse.json({ error: "문서를 찾을 수 없습니다." }, { status: 404 });
  }

  return NextResponse.json(result);
}
