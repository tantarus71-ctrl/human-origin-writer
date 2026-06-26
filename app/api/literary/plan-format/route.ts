import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { buildGenreCompletionPlan } from "@/engines/literary/completion/genreStructurePlanner";
import type { DocumentType } from "@/types/document";

const schema = z.object({
  transformMode: z.enum(["OFFICE", "LITERARY"]).default("LITERARY"),
  documentType: z.string().default("prose"),
  targetLength: z.number().int().positive().max(20000).optional(),
  lengthMode: z.enum(["around", "minimum", "maximum"]).optional(),
});

export async function POST(request: NextRequest) {
  const body = schema.parse(await request.json());
  const plan = buildGenreCompletionPlan({ ...body, documentType: body.documentType as DocumentType });
  return NextResponse.json(plan);
}
