import { prisma } from "@/lib/db";
import type { TransformMode } from "@/types/document";
import { genreTechniques, normalizeGenreKey } from "./genreTechniqueReference";

type GenreTechniqueRow = {
  id: string;
  genreKey: string;
  transformMode: TransformMode;
  techniqueKey: string;
  nameKo: string;
  category: string;
  description: string;
  promptRule: string;
  examples: unknown;
  avoidRules: unknown;
  scoreWeights: unknown;
  isActive: boolean;
};

export async function listGenreTechniques(input?: { genre?: string; transformMode?: TransformMode }) {
  const genreKey = input?.genre ? normalizeGenreKey(input.genre) : undefined;
  try {
    const rows = await prisma.$queryRaw<GenreTechniqueRow[]>`
      SELECT
        id,
        genre_key AS "genreKey",
        transform_mode AS "transformMode",
        technique_key AS "techniqueKey",
        name_ko AS "nameKo",
        category,
        description,
        prompt_rule AS "promptRule",
        examples,
        avoid_rules AS "avoidRules",
        score_weights AS "scoreWeights",
        is_active AS "isActive"
      FROM genre_techniques
      WHERE is_active = true
        AND (${genreKey ?? null}::text IS NULL OR genre_key = ${genreKey ?? null})
        AND (${input?.transformMode ?? null}::text IS NULL OR transform_mode = ${input?.transformMode ?? null})
      ORDER BY transform_mode ASC, genre_key ASC, category ASC, technique_key ASC
    `;
    return rows;
  } catch {
    return genreTechniques
      .filter((technique) => !genreKey || technique.genreKey === genreKey)
      .filter((technique) => !input?.transformMode || technique.transformMode === input.transformMode)
      .map((technique) => ({
        id: `${technique.genreKey}_${technique.techniqueKey}`,
        ...technique,
        isActive: technique.isActive ?? true,
      }));
  }
}
