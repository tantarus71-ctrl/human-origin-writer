import type { FictionScores } from "@/types/literary";
import { analyzeDialogue } from "./dialogueAnalyzer";
import { calculateFictionHumanScore } from "./literaryHumanScoreEngine";
import { checkPovConsistency } from "./povConsistencyChecker";
import { analyzeLiteraryText } from "./literaryAnalyzer";

export function analyzeFiction(text: string) {
  const base = analyzeLiteraryText({ text, genre: "fiction" });
  const fictionBase: Omit<FictionScores, "fictionHumanScore"> = {
    characterDesireScore: /(원했다|바랐다|찾고 있었다|필요했다)/.test(text) ? 82 : 46,
    conflictScore: /(하지만|그러나|막았다|거절|싫었다|싸웠다)/.test(text) ? 82 : 42,
    dialogueNaturalnessScore: analyzeDialogue(text),
    showDontTellScore: base.problems.includes("DIRECT_EMOTION_EXPLANATION") ? 48 : 78,
    povConsistencyScore: checkPovConsistency(text),
    sceneDensityScore: base.scores.sceneScore,
    tensionScore: /(그냥요|침묵|멈췄다|내려놓았다|문을 닫았다)/.test(text) ? 80 : 45,
    characterVoiceScore: analyzeDialogue(text),
    endingResonanceScore: base.scores.emotionalSubtextScore,
  };

  return {
    ...base,
    fictionScores: {
      ...fictionBase,
      fictionHumanScore: calculateFictionHumanScore(fictionBase),
    },
  };
}
