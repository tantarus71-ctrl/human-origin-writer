import { prisma } from "@/lib/db";
import { getSentenceById } from "./sentenceRepository";

export async function saveUserAnswers(
  sentenceId: string,
  answers: { questionId?: string; answerText: string; inputType?: string }[],
) {
  const sentence = await prisma.sentence.findUnique({
    where: { id: sentenceId },
    include: { questions: true },
  });

  if (!sentence) return null;

  await prisma.userInput.createMany({
    data: answers.map((answer) => ({
      sentenceId,
      questionId: answer.questionId,
      answerText: answer.answerText,
      inputType: answer.inputType
        ?? sentence.questions.find((question) => question.id === answer.questionId)?.inputType
        ?? "AUTHOR_OPINION",
    })),
  });

  await prisma.sentence.update({
    where: { id: sentenceId },
    data: { status: "ANSWERED" },
  });

  return getSentenceById(sentenceId);
}

export async function getAnswersBySentenceId(sentenceId: string) {
  return prisma.userInput.findMany({
    where: { sentenceId },
    orderBy: { createdAt: "asc" },
  });
}

export async function calculateCompletedRequiredInputs(sentenceId: string) {
  const questions = await prisma.question.findMany({
    where: { sentenceId, isRequired: true },
    select: { id: true },
  });
  const questionIds = questions.map((question) => question.id);
  const completed = await prisma.userInput.count({
    where: {
      sentenceId,
      questionId: { in: questionIds },
      answerText: { not: "" },
    },
  });

  return { required: questions.length, completed };
}
