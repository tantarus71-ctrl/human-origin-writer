import { NextRequest, NextResponse } from "next/server";
import type { TransformMode } from "@/types/document";
import { listGenreTechniques } from "@/engines/genre/genreTechniqueRepository";
import { genreTechniques, normalizeGenreKey } from "@/engines/genre/genreTechniqueReference";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const genre = searchParams.get("genre") ?? undefined;
  const transformMode = searchParams.get("transformMode") as TransformMode | null;

  const techniques = await listGenreTechniques({
    genre,
    transformMode: transformMode ?? undefined,
  });

  return NextResponse.json({
    count: techniques.length,
    genre: genre ? normalizeGenreKey(genre) : null,
    transformMode: transformMode ?? null,
    techniques,
    localFallbackCount: genreTechniques.length,
  });
}
