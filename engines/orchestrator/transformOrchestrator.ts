import type { DocumentType, LiteraryOptions, TransformMode } from "@/types/document";
import { splitIntoSentences } from "@/engines/common/sentenceSplitter";
import { resolveTransformMode } from "@/engines/common/documentTypeRouter";
import { analyzeOfficeSentence } from "@/engines/office/officeSentenceAnalyzer";
import { analyzeLiterarySentence } from "@/engines/literary/literarySentenceAnalyzer";

export type TransformAnalyzeInput = {
  documentId: string;
  text: string;
  documentType: DocumentType;
  transformMode?: TransformMode;
  literaryOptions?: LiteraryOptions;
};

export function analyzeByTransformMode(input: TransformAnalyzeInput) {
  const transformMode = resolveTransformMode(input.documentType, input.transformMode);

  const sentences = splitIntoSentences(input.text).map((sentence) => {
    const base = {
      documentId: input.documentId,
      paragraphIndex: sentence.paragraphIndex,
      sentenceIndex: sentence.sentenceIndex,
      text: sentence.text,
    };

    return transformMode === "OFFICE"
      ? analyzeOfficeSentence(base)
      : analyzeLiterarySentence({ ...base, documentType: input.documentType });
  });

  return { transformMode, sentences };
}
