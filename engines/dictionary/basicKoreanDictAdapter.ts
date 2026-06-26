import type { DictionaryAdapter } from "./dictionaryAdapter.types";
import { lookupLocalKoreanWord } from "./localKoreanLexicon";

export const basicKoreanDictAdapter: DictionaryAdapter = {
  source: "BASIC",
  async lookup(word) {
    const local = await lookupLocalKoreanWord(word);
    if (!local) return null;
    return {
      ...local,
      source: "BASIC",
      raw: { mock: true, note: "External Basic Korean Dictionary adapter is ready for API wiring.", local },
    };
  },
};
