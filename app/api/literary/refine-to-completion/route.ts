import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { refineToCompletion } from "@/engines/literary/completion/secondPassRefiner";
import type { DocumentType } from "@/types/document";

const schema = z.object({
  transformMode: z.enum(["OFFICE", "LITERARY"]).default("LITERARY"),
  documentType: z.string().default("prose"),
  text: z.string().min(1),
  originalText: z.string().optional(),
  userAnswerText: z.string().optional(),
  targetLength: z.number().int().positive().max(20000).optional(),
  lengthMode: z.enum(["around", "minimum", "maximum"]).optional(),
  preservationScore: z.number().min(0).max(100).optional(),
  aiPatternScore: z.number().min(0).max(100).optional(),
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  return NextResponse.json(refineToCompletion({ ...body, documentType: body.documentType as DocumentType }));
}
