import { NextRequest, NextResponse } from "next/server";
import { buildGenreTechniquePrompt, summarizeGenreTechniquePrompt } from "@/engines/genre/genreTechniquePromptBuilder";
import { refineGenreOutput } from "@/engines/genre/genreOutputRefiner";
import { getLocalGenreTechniques, normalizeGenreKey } from "@/engines/genre/genreTechniqueReference";
import type { TransformMode } from "@/types/document";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const transformMode = (body.transformMode ?? "LITERARY") as TransformMode;
  const documentType = String(body.documentType ?? body.genre ?? "prose");
  const sourceText = String(body.text ?? body.originalText ?? "");
  const targetLength = typeof body.targetLength === "number" ? body.targetLength : undefined;
  const genreKey = normalizeGenreKey(documentType);
  const techniques = getLocalGenreTechniques(genreKey, transformMode);

  return NextResponse.json({
    genreKey,
    transformMode,
    techniqueCount: techniques.length,
    promptContext: buildGenreTechniquePrompt({
      transformMode,
      documentType,
      originalText: sourceText,
      targetLength,
    }),
    refinedPreview: refineGenreOutput({
      text: sourceText,
      transformMode,
      documentType,
    }),
    summary: summarizeGenreTechniquePrompt({
      transformMode,
      documentType,
    }),
  });
}
