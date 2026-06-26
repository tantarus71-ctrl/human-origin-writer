import type { TransformMode } from "@/types/document";

export type GenreTechnique = {
  id?: string;
  genreKey: string;
  transformMode: TransformMode;
  techniqueKey: string;
  nameKo: string;
  category: string;
  description: string;
  promptRule: string;
  examples: string[];
  avoidRules?: string[];
  scoreWeights?: Record<string, number>;
  isActive?: boolean;
};

export type GenreTechniqueAnalysis = {
  genreKey: string;
  transformMode: TransformMode;
  appliedTechniqueCount: number;
  techniques: Array<Pick<GenreTechnique, "techniqueKey" | "nameKo" | "category" | "promptRule">>;
  promptContext: string;
  scoreReasons: string[];
};
