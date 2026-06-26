import type { DocumentType } from "@/types/document";
import type { LiteraryGenre, WritingEngine } from "@/types/literary";

const literaryGenres: LiteraryGenre[] = [
  "poetry",
  "prose",
  "essay",
  "fiction",
  "short_fiction",
  "short_story",
  "memoir",
  "diary",
  "monologue",
];

export function getWritingEngine(documentType: DocumentType): WritingEngine {
  return literaryGenres.includes(documentType as LiteraryGenre) ? "literary" : "practical";
}

export function classifyLiteraryGenre(documentType: DocumentType, text: string): LiteraryGenre {
  if (literaryGenres.includes(documentType as LiteraryGenre)) {
    return documentType as LiteraryGenre;
  }

  if (text.includes("\n") && text.split(/\n+/).some((line) => line.trim().length < 20)) {
    return "poetry";
  }

  return "essay";
}
