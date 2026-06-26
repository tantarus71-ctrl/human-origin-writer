import { jsonResponse } from "@/lib/jsonResponse";
import { normalizeDictionaryQuery } from "@/engines/dictionary/dictionaryNormalizer";
import { findHumanOriginLexiconEntry } from "@/engines/dictionary/humanOriginLexicon";
import { lookupLocalKoreanWord } from "@/engines/dictionary/localKoreanLexicon";
import { readDictionaryCache, persistDictionaryEntry, writeDictionaryCache } from "@/engines/dictionary/dictionaryCache";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const word = normalizeDictionaryQuery(searchParams.get("word") ?? "");

  if (!word) {
    return jsonResponse({ error: "word query is required." }, { status: 400 });
  }

  const cacheKey = `local:${word}`;
  const cached = await readDictionaryCache(cacheKey);
  const lookup = cached ?? await lookupLocalKoreanWord(word);
  const humanOrigin = findHumanOriginLexiconEntry(word);

  if (!lookup && !humanOrigin) {
    return jsonResponse({
      word,
      sources: [],
      humanOrigin: null,
      message: "로컬 한국어 참조 사전에 아직 등록되지 않은 표현입니다.",
    });
  }

  if (lookup && !cached) {
    await persistDictionaryEntry(lookup);
    await writeDictionaryCache({
      query: word,
      source: lookup.source,
      cacheKey,
      response: lookup,
    });
  }

  return jsonResponse({
    word,
    sources: lookup ? [{
      source: lookup.source,
      definition: lookup.definition,
      pos: lookup.pos,
      examples: lookup.examples ?? [],
      isStandard: lookup.isStandard ?? false,
    }] : [],
    humanOrigin: humanOrigin ? {
      category: humanOrigin.category,
      aiPatternType: humanOrigin.aiPatternType,
      riskScore: humanOrigin.riskScore,
      officeReplacements: humanOrigin.officeReplacements,
      literaryReplacements: humanOrigin.literaryReplacements,
      humanizeStrategy: humanOrigin.humanizeStrategy,
    } : null,
  });
}
