export function normalizeDictionaryQuery(value: string) {
  return value
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
}

export function splitKoreanSentences(text: string) {
  return text
    .normalize("NFC")
    .split(/(?<=[.!?。！？]|다\.|요\.|다\n|요\n)|\n{2,}/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

export function riskLevel(score: number): "LOW" | "MEDIUM" | "HIGH" {
  if (score >= 0.72) return "HIGH";
  if (score >= 0.42) return "MEDIUM";
  return "LOW";
}

export function uniqueStrings(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}
