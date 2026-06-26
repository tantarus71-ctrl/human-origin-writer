import type { DictionaryAdapter } from "./dictionaryAdapter.types";
import { lookupLocalKoreanWord } from "./localKoreanLexicon";

export const standardKoreanDictAdapter: DictionaryAdapter = {
  source: "STANDARD",
  async lookup(word) {
    const local = await lookupLocalKoreanWord(word);
    if (!local) return null;
    return {
      ...local,
      source: "STANDARD",
      raw: { mock: true, note: "External Standard Korean Dictionary adapter is ready for API wiring.", local },
    };
  },
};
