import type { TransformMode } from "@/types/document";
import type { DictionaryTokenReference, SentenceReferenceResult } from "./dictionaryAdapter.types";
import { lookupLocalKoreanWord } from "./localKoreanLexicon";
import { riskLevel, uniqueStrings } from "./dictionaryNormalizer";
import { fallbackHintsForLabel, replacementHintsForEntry } from "./replacementHintGenerator";
import { findLexiconMatches } from "./humanOriginLexicon";

const officeRules = [
  { phrase: "중요한 역할", label: "VAGUE_CONTRIBUTION", riskScore: 0.68 },
  { phrase: "다양한", label: "GENERIC_EXPRESSION", riskScore: 0.64 },
  { phrase: "향상", label: "VAGUE_IMPROVEMENT", riskScore: 0.62 },
  { phrase: "기여", label: "VAGUE_CONTRIBUTION", riskScore: 0.58 },
  { phrase: "기대된다", label: "FORMULAIC_ENDING", riskScore: 0.66 },
  { phrase: "효과적", label: "ABSTRACT_BUSINESS_TERM", riskScore: 0.56 },
];

const literaryRules = [
  { phrase: "외로움", label: "DIRECT_EMOTION", riskScore: 0.78 },
  { phrase: "그리움", label: "DIRECT_EMOTION", riskScore: 0.74 },
  { phrase: "불안", label: "DIRECT_EMOTION", riskScore: 0.75 },
  { phrase: "깊은", label: "INTENSIFIER", riskScore: 0.45 },
  { phrase: "마치", label: "CLICHE_RISK", riskScore: 0.5 },
];

function mergeTokens(tokens: DictionaryTokenReference[]) {
  return tokens
    .sort((a, b) => b.riskScore - a.riskScore)
    .filter((token, index, sorted) => {
      return !sorted.slice(0, index).some((accepted) =>
        token.startOffset < accepted.endOffset && token.endOffset > accepted.startOffset,
      );
    })
    .sort((a, b) => a.startOffset - b.startOffset);
}

export async function analyzeSentenceReferences(
  sentence: string,
  transformMode: TransformMode,
): Promise<SentenceReferenceResult> {
  const tokens: DictionaryTokenReference[] = [];

  for (const match of findLexiconMatches(sentence)) {
    const replacementHints = replacementHintsForEntry(match.entry, transformMode);
    if (!replacementHints.length) continue;
    const lookup = await lookupLocalKoreanWord(match.entry.word);
    tokens.push({
      word: match.entry.word,
      label: match.entry.category,
      riskScore: match.entry.riskScore,
      definition: lookup?.definition,
      replacementHints,
      humanizeStrategy: match.entry.humanizeStrategy,
      startOffset: match.startOffset,
      endOffset: match.endOffset,
      source: "HUMAN_ORIGIN_LEXICON",
    });
  }

  const rules = transformMode === "OFFICE" ? officeRules : literaryRules;
  for (const rule of rules) {
    let start = sentence.indexOf(rule.phrase);
    while (start >= 0) {
      if (!tokens.some((token) => token.startOffset === start && token.word === rule.phrase)) {
        tokens.push({
          word: rule.phrase,
          label: rule.label,
          riskScore: rule.riskScore,
          replacementHints: fallbackHintsForLabel(rule.label, transformMode),
          startOffset: start,
          endOffset: start + rule.phrase.length,
          source: "LOCAL",
        });
      }
      start = sentence.indexOf(rule.phrase, start + rule.phrase.length);
    }
  }

  const merged = mergeTokens(tokens);
  const averageRiskScore = merged.length
    ? Number((merged.reduce((sum, token) => sum + token.riskScore, 0) / merged.length).toFixed(2))
    : 0;
  const topRisks = uniqueStrings(merged.map((token) => token.label)).slice(0, 5);

  return {
    sentence,
    transformMode,
    tokens: merged,
    detectedWords: uniqueStrings(merged.map((token) => token.word)),
    replacementHints: uniqueStrings(merged.flatMap((token) => token.replacementHints)).slice(0, 8),
    riskSummary: {
      averageRiskScore,
      topRisks,
      riskLevel: riskLevel(averageRiskScore),
    },
  };
}
