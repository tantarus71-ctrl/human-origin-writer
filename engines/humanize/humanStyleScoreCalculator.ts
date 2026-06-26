import type { TransformMode } from "@/types/document";
import type { HumanStyleFeatures } from "./humanStyleFeatureExtractor";

function weighted(parts: Array<[number, number]>) {
  return Math.round(parts.reduce((sum, [score, weight]) => sum + score * weight, 0));
}

export function calculateHumanStyleScores(features: HumanStyleFeatures, transformMode: TransformMode) {
  const humanHandwritingStyleScore = weighted([
    [features.concreteness, 0.15],
    [features.userExperience, 0.15],
    [features.authorJudgment, 0.12],
    [features.rhythm, 0.12],
    [features.abstractionReduction, 0.1],
    [features.formulaicEndingReduction, 0.08],
    [features.realism, 0.08],
    [features.readerAwareness, 0.07],
    [features.redundancyRemoval, 0.06],
    [features.styleConsistency, 0.07],
  ]);

  const literaryHumanStyleScore = weighted([
    [features.scene, 0.18],
    [features.sensory, 0.16],
    [features.emotionalSubtext, 0.14],
    [features.rhythm, 0.12],
    [features.silenceSpace, 0.1],
    [features.metaphorFreshness, 0.08],
    [features.authorialVoice, 0.08],
    [features.characterAction, 0.07],
    [features.endingResonance, 0.07],
  ]);

  return {
    humanHandwritingStyleScore,
    literaryHumanStyleScore,
    selectedHumanStyleScore: transformMode === "LITERARY" ? literaryHumanStyleScore : humanHandwritingStyleScore,
  };
}

