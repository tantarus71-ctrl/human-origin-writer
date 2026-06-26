import { analyzeLiteraryText } from "./literaryAnalyzer";

export function analyzeEssay(text: string) {
  return analyzeLiteraryText({ text, genre: "essay" });
}
