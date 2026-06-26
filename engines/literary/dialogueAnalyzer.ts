export function analyzeDialogue(text: string) {
  const dialogueCount = (text.match(/[“"].+?[”"]/g) ?? []).length;
  const infoDumpRisk = /(설명했다|말해주었다|알려주었다)/.test(text) ? 20 : 0;
  return Math.max(20, Math.min(96, 45 + dialogueCount * 12 - infoDumpRisk));
}
