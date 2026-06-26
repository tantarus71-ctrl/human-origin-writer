export type WritingEngine = "practical" | "literary";

export type LiteraryGenre =
  | "poetry"
  | "prose"
  | "essay"
  | "fiction"
  | "short_fiction"
  | "short_story"
  | "memoir"
  | "diary"
  | "monologue";

export type LiteraryLabel =
  | "SENSORY_DETAIL"
  | "CONCRETE_IMAGE"
  | "EMOTIONAL_SUBTEXT"
  | "AUTHORIAL_VOICE"
  | "RHYTHM_VARIATION"
  | "IMPLIED_MEANING"
  | "SCENE_PRESENT"
  | "MEMORY_ANCHOR"
  | "SYMBOLIC_OBJECT"
  | "NATURAL_PAUSE"
  | "UNFINISHED_FEELING"
  | "RESONANT_ENDING"
  | "LINE_BREAK_EFFECTIVE"
  | "IMAGE_COMPRESSION"
  | "METAPHOR_ORIGINALITY"
  | "SILENCE_SPACE"
  | "REFLECTIVE_FLOW"
  | "PERSONAL_EPISODE"
  | "SELF_DISCLOSURE"
  | "THOUGHT_SHIFT"
  | "CHARACTER_DESIRE"
  | "CONFLICT_PRESENT"
  | "DIALOGUE_NATURAL"
  | "SHOW_DONT_TELL"
  | "POV_CONSISTENT"
  | "SCENE_OVER_SUMMARY";

export type LiteraryProblemLabel =
  | "DIRECT_EMOTION_EXPLANATION"
  | "CLICHE_METAPHOR"
  | "OVERLY_PRETTY_LANGUAGE"
  | "ABSTRACT_EMOTION"
  | "NO_SCENE"
  | "INFO_DUMP_DIALOGUE"
  | "MORALIZING_ENDING"
  | "TOO_SMOOTH"
  | "NO_CONTRADICTION"
  | "VOICE_UNIFORMITY"
  | "POV_DRIFT"
  | "NO_INTERPRETIVE_SPACE";

export type LiteraryScores = {
  sensoryScore: number;
  imageryScore: number;
  emotionalSubtextScore: number;
  rhythmScore: number;
  sceneScore: number;
  authorialVoiceScore: number;
  clicheRiskScore: number;
  genreFitScore: number;
  literaryHumanScore: number;
};

export type FictionScores = {
  characterDesireScore: number;
  conflictScore: number;
  dialogueNaturalnessScore: number;
  showDontTellScore: number;
  povConsistencyScore: number;
  sceneDensityScore: number;
  tensionScore: number;
  characterVoiceScore: number;
  endingResonanceScore: number;
  fictionHumanScore: number;
};

export type LiteraryAnalysis = {
  genre: LiteraryGenre;
  labels: LiteraryLabel[];
  problems: LiteraryProblemLabel[];
  questions: string[];
  scores: LiteraryScores;
  fictionScores?: FictionScores;
};
