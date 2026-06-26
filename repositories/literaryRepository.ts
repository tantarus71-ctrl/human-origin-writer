import { prisma } from "@/lib/db";

export async function saveLiteraryAnalysis(input: {
  documentId: string;
  sentenceId?: string;
  genre: string;
  sensoryScore?: number;
  imageryScore?: number;
  emotionalSubtextScore?: number;
  rhythmScore?: number;
  sceneScore?: number;
  authorialVoiceScore?: number;
  clicheScore?: number;
  genreFitScore?: number;
  literaryHumanScore?: number;
  problemLabels?: unknown;
  suggestedQuestions?: unknown;
}) {
  return prisma.literaryAnalysis.create({
    data: {
      ...input,
      problemLabels: input.problemLabels ?? undefined,
      suggestedQuestions: input.suggestedQuestions ?? undefined,
    },
  });
}

export async function saveFictionAnalysis(input: {
  documentId: string;
  sceneIndex?: number;
  povType?: string;
  characterDesireScore?: number;
  conflictScore?: number;
  dialogueNaturalnessScore?: number;
  showDontTellScore?: number;
  povConsistencyScore?: number;
  sceneDensityScore?: number;
  tensionScore?: number;
  characterVoiceNotes?: unknown;
  problems?: unknown;
}) {
  return prisma.fictionAnalysis.create({
    data: {
      ...input,
      characterVoiceNotes: input.characterVoiceNotes ?? undefined,
      problems: input.problems ?? undefined,
    },
  });
}

export async function saveLiteraryRewriteLog(input: {
  documentId: string;
  originalText: string;
  rewrittenText: string;
  genre: string;
  appliedOperations?: unknown;
  literaryHumanScore?: number;
  meaningPreservationScore?: number;
  emotionalPreservationScore?: number;
  clicheRisk?: number;
}) {
  return prisma.literaryRewriteLog.create({
    data: {
      ...input,
      appliedOperations: input.appliedOperations ?? undefined,
    },
  });
}
