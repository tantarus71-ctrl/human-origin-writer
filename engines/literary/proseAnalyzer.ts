import { analyzeLiteraryText } from "./literaryAnalyzer";

export function analyzeProse(text: string) {
  return analyzeLiteraryText({ text, genre: "prose" });
}
