import { analyzeLiteraryText } from "./literaryAnalyzer";

export function analyzePoetry(text: string) {
  return analyzeLiteraryText({ text, genre: "poetry" });
}
