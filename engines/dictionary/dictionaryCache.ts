import { prisma } from "@/lib/db";
import type { DictionaryLookupResult } from "./dictionaryAdapter.types";

function jsonSafe(value: unknown) {
  return JSON.parse(JSON.stringify(value ?? null));
}

export async function readDictionaryCache(cacheKey: string) {
  try {
    const cached = await prisma.dictionaryCache.findUnique({ where: { cacheKey } });
    if (!cached) return null;
    if (cached.expiresAt && cached.expiresAt.getTime() < Date.now()) return null;
    return cached.response as DictionaryLookupResult;
  } catch {
    return null;
  }
}

export async function writeDictionaryCache(input: {
  query: string;
  source: string;
  cacheKey: string;
  response: DictionaryLookupResult;
}) {
  try {
    return await prisma.dictionaryCache.upsert({
      where: { cacheKey: input.cacheKey },
      update: {
        response: jsonSafe(input.response),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      },
      create: {
        query: input.query,
        source: input.source,
        cacheKey: input.cacheKey,
        response: jsonSafe(input.response),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      },
    });
  } catch {
    return null;
  }
}

export async function persistDictionaryEntry(result: DictionaryLookupResult) {
  try {
    return await prisma.dictionaryEntry.upsert({
      where: {
        word_source: {
          word: result.word,
          source: result.source,
        },
      },
      update: {
        pos: result.pos,
        definition: result.definition,
        example: result.examples?.[0],
        isStandard: result.isStandard,
        rawResponse: jsonSafe(result.raw ?? result),
      },
      create: {
        word: result.word,
        source: result.source,
        pos: result.pos,
        definition: result.definition,
        example: result.examples?.[0],
        isStandard: result.isStandard,
        rawResponse: jsonSafe(result.raw ?? result),
      },
    });
  } catch {
    return null;
  }
}
