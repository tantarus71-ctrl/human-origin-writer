export function analyzeRhythm(text: string) {
  const sentences = text.split(/(?<=[.!?。！？]|다\.|요\.|니다\.)\s+|\n+/).filter(Boolean);
  const lengths = sentences.map((sentence) => sentence.trim().length);
  const uniqueLengths = new Set(lengths.map((length) => Math.round(length / 10) * 10));

  return Math.min(95, 35 + uniqueLengths.size * 12 + (text.includes("\n") ? 12 : 0));
}
