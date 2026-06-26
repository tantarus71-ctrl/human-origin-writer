import type { FictionScores, LiteraryGenre, LiteraryScores } from "@/types/literary";

export function calculateLiteraryHumanScore(scores: Omit<LiteraryScores, "literaryHumanScore">) {
  return Math.round(
    scores.sensoryScore * 0.18 +
      scores.sceneScore * 0.16 +
      scores.emotionalSubtextScore * 0.14 +
      scores.rhythmScore * 0.12 +
      scores.authorialVoiceScore * 0.12 +
      scores.imageryScore * 0.1 +
      (100 - scores.clicheRiskScore) * 0.12 +
      scores.genreFitScore * 0.06,
  );
}

export function calculatePoetryHumanScore(scores: Omit<LiteraryScores, "literaryHumanScore">) {
  return Math.round(
    scores.imageryScore * 0.2 +
      scores.sensoryScore * 0.18 +
      scores.genreFitScore * 0.15 +
      scores.rhythmScore * 0.12 +
      scores.sceneScore * 0.12 +
      (100 - scores.clicheRiskScore) * 0.1 +
      scores.emotionalSubtextScore * 0.08 +
      scores.authorialVoiceScore * 0.05,
  );
}

export function calculateFictionHumanScore(scores: Omit<FictionScores, "fictionHumanScore">) {
  return Math.round(
    scores.characterDesireScore * 0.15 +
      scores.conflictScore * 0.15 +
      scores.sceneDensityScore * 0.15 +
      scores.dialogueNaturalnessScore * 0.12 +
      scores.povConsistencyScore * 0.1 +
      scores.showDontTellScore * 0.1 +
      scores.tensionScore * 0.1 +
      scores.characterVoiceScore * 0.08 +
      scores.endingResonanceScore * 0.05,
  );
}

export function scoreForGenre(genre: LiteraryGenre, scores: Omit<LiteraryScores, "literaryHumanScore">) {
  return genre === "poetry" ? calculatePoetryHumanScore(scores) : calculateLiteraryHumanScore(scores);
}
