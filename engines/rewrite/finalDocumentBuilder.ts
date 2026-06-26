import type { HumanOriginSentence } from "@/types/sentence";

export function buildFinalDocument(sentences: HumanOriginSentence[]) {
  return sentences
    .sort((a, b) => a.paragraphIndex - b.paragraphIndex || a.sentenceIndex - b.sentenceIndex)
    .map((sentence) => sentence.rewrittenText ?? sentence.originalText)
    .join(" ");
}
