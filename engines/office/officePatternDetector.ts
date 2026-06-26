import { detectPatterns } from "@/engines/analysis/patternDetector";

export function detectOfficePatterns(sentence: string) {
  return detectPatterns(sentence);
}
