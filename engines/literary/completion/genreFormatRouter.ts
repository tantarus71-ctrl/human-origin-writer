import type { DocumentType, TransformMode } from "@/types/document";
import { essayCompletionProfile } from "./essayCompletionRules";
import { fictionCompletionProfile } from "./fictionCompletionRules";
import type { GenreFormatProfile, LiteraryCompletionGenre } from "./genreCompletionTypes";
import { memoirCompletionProfile } from "./memoirCompletionRules";
import { poetryCompletionProfile } from "./poetryCompletionRules";
import { proseCompletionProfile } from "./proseCompletionRules";

const profileByGenre: Record<LiteraryCompletionGenre, GenreFormatProfile> = {
  poetry: poetryCompletionProfile,
  prose: proseCompletionProfile,
  essay: essayCompletionProfile,
  fiction: fictionCompletionProfile,
  novel: { ...fictionCompletionProfile, genreKey: "novel", formatName: "장편/소설" },
  short_story: { ...fictionCompletionProfile, genreKey: "short_story", formatName: "단편소설" },
  memoir: memoirCompletionProfile,
};

export function normalizeCompletionGenre(documentType: DocumentType): LiteraryCompletionGenre {
  if (documentType === "poetry") return "poetry";
  if (documentType === "prose") return "prose";
  if (documentType === "essay") return "essay";
  if (documentType === "memoir") return "memoir";
  if (documentType === "novel") return "novel";
  if (documentType === "short_story") return "short_story";
  return "fiction";
}

export function shouldUseCompletionEngine(transformMode: TransformMode, documentType: DocumentType) {
  if (transformMode !== "LITERARY") return false;
  return ["poetry", "prose", "essay", "fiction", "novel", "short_story", "memoir"].includes(documentType);
}

export function routeGenreFormat(input: {
  transformMode: TransformMode;
  documentType: DocumentType;
}): GenreFormatProfile {
  if (!shouldUseCompletionEngine(input.transformMode, input.documentType)) {
    return proseCompletionProfile;
  }
  return profileByGenre[normalizeCompletionGenre(input.documentType)];
}

export function listGenreFormatProfiles() {
  return Object.values(profileByGenre);
}
