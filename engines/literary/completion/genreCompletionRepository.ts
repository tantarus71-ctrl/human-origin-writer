import { prisma } from "@/lib/db";
import type { CompletionScoreBreakdown, GenreCompletionPlan } from "./genreCompletionTypes";

export async function saveGenreCompletionResult(input: {
  documentId?: string;
  runId?: string;
  genreKey: string;
  transformMode: string;
  sourceText: string;
  finalText: string;
  plan: GenreCompletionPlan;
  score: CompletionScoreBreakdown;
}) {
  try {
    await prisma.$executeRaw`
      INSERT INTO genre_completion_results (
        id, document_id, run_id, genre_key, transform_mode, source_text, final_text,
        completion_score, gate_status, checklist_json, missing_requirements_json, created_at
      )
      VALUES (
        gen_random_uuid()::text, ${input.documentId ?? null}, ${input.runId ?? null}, ${input.genreKey},
        ${input.transformMode}, ${input.sourceText}, ${input.finalText}, ${input.score.totalScore},
        ${input.score.gateStatus}, ${JSON.stringify(input.score)}::jsonb,
        ${JSON.stringify(input.score.missingRequirements)}::jsonb, NOW()
      )
    `;
  } catch {
    // Completion logging must not block rewriting in local development.
  }
}
