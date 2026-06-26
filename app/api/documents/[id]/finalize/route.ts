import { NextResponse } from "next/server";
import { finalizeDocument } from "@/services/documentService";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const result = await finalizeDocument(id);

  if (!result) {
    return NextResponse.json({ error: "문서를 찾을 수 없습니다." }, { status: 404 });
  }

  return NextResponse.json(result);
}
