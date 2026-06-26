export function splitIntoSentences(text: string) {
  return text
    .split(/\n+/)
    .flatMap((paragraph, paragraphIndex) =>
      (paragraph.trim().match(/[^.!\n]+[.!]?/g) ?? [])
        .map((sentence) => sentence.trim())
        .filter(Boolean)
        .map((sentence, sentenceIndex) => ({
          paragraphIndex,
          sentenceIndex,
          text: sentence,
        })),
    );
}
