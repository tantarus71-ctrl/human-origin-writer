import type { LiteraryAnalysis, LiteraryGenre, LiteraryLabel, LiteraryScores } from "@/types/literary";
import { calculateClicheRisk } from "./metaphorClicheDetector";
import { detectLiteraryProblems } from "./literaryPatternDetector";
import { generateLiteraryQuestions } from "./literaryQuestionGenerator";
import { analyzeRhythm } from "./rhythmAnalyzer";
import { scoreForGenre } from "./literaryHumanScoreEngine";

export function analyzeLiteraryText(input: { text: string; genre: LiteraryGenre }): LiteraryAnalysis {
  const { text, genre } = input;
  const problems = detectLiteraryProblems(text);
  const hasSensory = /(빛|소리|냄새|차갑|뜨겁|손|입술|비|바람|먼지|김이)/.test(text);
  const hasScene = !problems.includes("NO_SCENE");
  const hasVoice = /(나는|내가|우리는|그는|그녀는|민수는)/.test(text);
  const hasMemory = /(그때|오래된|어릴|기억|지난|처음)/.test(text);
  const labels: LiteraryLabel[] = [];

  if (hasSensory) labels.push("SENSORY_DETAIL");
  if (hasScene) labels.push("SCENE_PRESENT", "CONCRETE_IMAGE");
  if (!problems.includes("DIRECT_EMOTION_EXPLANATION")) labels.push("EMOTIONAL_SUBTEXT");
  if (hasVoice) labels.push("AUTHORIAL_VOICE");
  if (hasMemory) labels.push("MEMORY_ANCHOR");
  if (text.includes("\n")) labels.push("NATURAL_PAUSE", "RHYTHM_VARIATION");
  if (genre === "essay" && hasMemory) labels.push("PERSONAL_EPISODE", "THOUGHT_SHIFT");
  if (genre === "fiction") labels.push("SCENE_OVER_SUMMARY");

  const scoreBase: Omit<LiteraryScores, "literaryHumanScore"> = {
    sensoryScore: hasSensory ? 82 : 42,
    imageryScore: hasScene ? 80 : 36,
    emotionalSubtextScore: problems.includes("DIRECT_EMOTION_EXPLANATION") ? 38 : 78,
    rhythmScore: analyzeRhythm(text),
    sceneScore: hasScene ? 82 : 34,
    authorialVoiceScore: hasVoice ? 78 : 40,
    clicheRiskScore: calculateClicheRisk(text),
    genreFitScore: genre === "poetry" && text.includes("\n") ? 85 : 72,
  };

  return {
    genre,
    labels,
    problems,
    questions: generateLiteraryQuestions(genre),
    scores: {
      ...scoreBase,
      literaryHumanScore: scoreForGenre(genre, scoreBase),
    },
  };
}
