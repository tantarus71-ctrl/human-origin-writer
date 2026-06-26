import type { DictionaryAdapter } from "./dictionaryAdapter.types";
import { lookupLocalKoreanWord } from "./localKoreanLexicon";

export const urimalsaemAdapter: DictionaryAdapter = {
  source: "URIMALSAEM",
  async lookup(word) {
    const local = await lookupLocalKoreanWord(word);
    if (!local) return null;
    return {
      ...local,
      source: "URIMALSAEM",
      raw: { mock: true, note: "External Urimalsaem adapter is ready for API wiring.", local },
    };
  },
};
