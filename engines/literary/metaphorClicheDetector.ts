export function calculateClicheRisk(text: string) {
  const cliches = ["별처럼", "꽃처럼", "바다처럼", "시간은 흐르고", "마음 한켠", "빛과 어둠"];
  return Math.min(95, cliches.filter((phrase) => text.includes(phrase)).length * 28);
}
