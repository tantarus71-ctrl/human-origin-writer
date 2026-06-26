import type { HumanOriginSentence } from "@/types/sentence";
import { prisma } from "@/lib/db";
import { mapSentence } from "./mappers";

const include = {
  scores: true,
  patterns: true,
  problems: true,
  questions: true,
  userInputs: true,
} as const;

export async function createSentencesWithDetails(documentId: string, sentences: HumanOriginSentence[]) {
  return Promise.all(
    sentences.map((sentence) =>
      prisma.sentence.create({
        data: {
          id: sentence.id,
          documentId,
          paragraphIndex: sentence.paragraphIndex,
          sentenceIndex: sentence.sentenceIndex,
          originalText: sentence.originalText,
          rewrittenText: sentence.rewrittenText,
          aiPatternScore: sentence.aiPatternScore,
          editNecessityScore: sentence.editNecessityScore,
          status: sentence.status,
          scores: { create: sentence.scores },
          patterns: { create: sentence.patterns },
          problems: {
            create: sentence.problems.map((problem) => ({
              problemType: problem,
              severity: 0.8,
            })),
          },
          questions: { create: sentence.questions },
        },
        include,
      }),
    ),
  );
}

export async function getSentenceById(sentenceId: string) {
  const sentence = await prisma.sentence.findUnique({
    where: { id: sentenceId },
    include,
  });

  return sentence ? mapSentence(sentence) : null;
}

export async function updateSentenceStatus(sentenceId: string, status: string) {
  const sentence = await prisma.sentence.update({
    where: { id: sentenceId },
    data: { status },
    include,
  });

  return mapSentence(sentence);
}

export async function updateRewrittenText(sentenceId: string, rewrittenText: string, status: string) {
  const sentence = await prisma.sentence.update({
    where: { id: sentenceId },
    data: { rewrittenText, status },
    include,
  });

  return mapSentence(sentence);
}
