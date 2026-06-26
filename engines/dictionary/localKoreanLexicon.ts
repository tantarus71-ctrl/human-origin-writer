import type { DictionaryAdapter, DictionaryLookupResult } from "./dictionaryAdapter.types";
import { findHumanOriginLexiconEntry } from "./humanOriginLexicon";
import { normalizeDictionaryQuery } from "./dictionaryNormalizer";

const localDefinitions: Record<string, DictionaryLookupResult> = {
  효율성: {
    word: "효율성",
    source: "LOCAL",
    pos: "명사",
    definition: "들인 노력이나 시간에 비해 얻는 결과가 큰 성질.",
    examples: ["업무 효율성을 높이다."],
    isStandard: true,
  },
  경쟁력: {
    word: "경쟁력",
    source: "LOCAL",
    pos: "명사",
    definition: "비슷한 대상과 겨루어 이길 수 있는 힘.",
    examples: ["서비스 경쟁력을 높이다."],
    isStandard: true,
  },
  외로움: {
    word: "외로움",
    source: "LOCAL",
    pos: "명사",
    definition: "홀로 되어 쓸쓸한 마음이나 상태.",
    examples: ["깊은 외로움을 느끼다."],
    isStandard: true,
  },
  그리움: {
    word: "그리움",
    source: "LOCAL",
    pos: "명사",
    definition: "보고 싶거나 만나고 싶은 마음.",
    examples: ["오래된 그리움이 남다."],
    isStandard: true,
  },
  불안: {
    word: "불안",
    source: "LOCAL",
    pos: "명사",
    definition: "마음이 편하지 않고 조마조마한 상태.",
    examples: ["막연한 불안을 느끼다."],
    isStandard: true,
  },
};

export const localKoreanLexiconAdapter: DictionaryAdapter = {
  source: "LOCAL",
  async lookup(word: string) {
    const query = normalizeDictionaryQuery(word);
    const direct = localDefinitions[query];
    if (direct) return direct;

    const humanOrigin = findHumanOriginLexiconEntry(query);
    if (!humanOrigin) return null;

    return {
      word: humanOrigin.word,
      source: "LOCAL",
      definition: humanOrigin.humanizeStrategy,
      examples: [...humanOrigin.officeReplacements, ...humanOrigin.literaryReplacements].slice(0, 3),
      isStandard: false,
      raw: humanOrigin,
    };
  },
};

export async function lookupLocalKoreanWord(word: string) {
  return localKoreanLexiconAdapter.lookup(word);
}
