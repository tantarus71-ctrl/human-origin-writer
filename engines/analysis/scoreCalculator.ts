import type { SentenceScore } from "@/types/sentence";

const abstractTerms = /(효율성|경쟁력|혁신|가치|가능성|중요성|방향성|전략|최적화|고도화|시너지|체계|성과|역량)/g;
const concreteMarkers = /(예를 들어|실제로|고객|매출|비용|기간|배송|문의|물류|제조|교육|병원|프로젝트|\d)/;
const evidenceMarkers = /(자료|조사|연구|수치|출처|근거|비교|설문|통계|\d+%?)/;
const authorVoiceMarkers = /(내 판단|중요하게 봐야|현장에서 보면|가장 먼저|우려되는|핵심은|나는|우리는)/;
const formulaicEndings = /(기여할 수 있다|중요하다|필요하다|기대된다|보인다|가능성이 있다|영향을 미친다)/;
const connectors = /(또한|따라서|이러한|그러나|반면|결과적으로|종합적으로|이를 통해)/g;

function clamp(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function countMatches(sentence: string, pattern: RegExp) {
  return sentence.match(pattern)?.length ?? 0;
}

export function calculateSentenceScores(sentence: string, patternCount: number): SentenceScore {
  const hasNumber = /\d/.test(sentence);
  const hasConcreteMarker = concreteMarkers.test(sentence);
  const hasEvidence = evidenceMarkers.test(sentence);
  const hasAuthorVoice = authorVoiceMarkers.test(sentence);
  const abstractCount = countMatches(sentence, abstractTerms);
  const connectorCount = countMatches(sentence, connectors);
  const sentenceLength = sentence.length;

  const genericnessScore = clamp(32 + patternCount * 14 + (hasConcreteMarker ? -18 : 18));
  const abstractionScore = clamp(abstractCount * 22 + (hasConcreteMarker ? 10 : 38));
  const specificityDeficitScore = clamp(100 - ((hasConcreteMarker ? 45 : 0) + (hasNumber ? 20 : 0) + (sentenceLength > 55 ? 15 : 0)));
  const evidenceDeficitScore = clamp(hasEvidence ? 24 : 72);
  const exampleDeficitScore = clamp(/(예를 들어|실제로|현장|사례|고객|상황)/.test(sentence) ? 24 : 78);
  const humanVoiceAbsenceScore = clamp(hasAuthorVoice ? 22 : 76);
  const formulaicEndingScore = clamp(formulaicEndings.test(sentence) ? 76 : 24);
  const connectorRepetitionScore = clamp(connectorCount > 1 ? connectorCount * 24 : connectorCount * 12);
  const semanticThinnessScore = clamp(sentenceLength > 42 && !hasConcreteMarker ? 76 : sentenceLength < 28 ? 68 : 32);
  const redundancyScore = clamp(/(효율성.*효율|경쟁력.*경쟁|중요.*중요|가치.*가치)/.test(sentence) ? 72 : 18);
  const overNeutralityScore = clamp(/(균형 잡힌|신중한 검토|종합적인 판단|여러 요소를 고려)/.test(sentence) ? 70 : 20);
  const toneMismatchScore = clamp(/(짱|대박|겁나|완전|ㅋㅋ)/.test(sentence) ? 75 : 15);

  return {
    genericnessScore,
    abstractionScore,
    specificityDeficitScore,
    evidenceDeficitScore,
    exampleDeficitScore,
    humanVoiceAbsenceScore,
    formulaicEndingScore,
    connectorRepetitionScore,
    semanticThinnessScore,
    redundancyScore,
    overNeutralityScore,
    toneMismatchScore,
  };
}

export function calculateAiPatternScore(scores: SentenceScore) {
  return clamp(
    scores.genericnessScore * 0.14
    + scores.abstractionScore * 0.09
    + scores.specificityDeficitScore * 0.14
    + scores.evidenceDeficitScore * 0.11
    + scores.exampleDeficitScore * 0.08
    + scores.humanVoiceAbsenceScore * 0.11
    + scores.formulaicEndingScore * 0.08
    + scores.connectorRepetitionScore * 0.05
    + scores.semanticThinnessScore * 0.08
    + scores.redundancyScore * 0.05
    + scores.overNeutralityScore * 0.04
    + scores.toneMismatchScore * 0.03,
  );
}

export function calculateEditNecessityScore(scores: SentenceScore) {
  return clamp(
    scores.specificityDeficitScore * 0.2
    + scores.evidenceDeficitScore * 0.15
    + scores.exampleDeficitScore * 0.12
    + scores.humanVoiceAbsenceScore * 0.15
    + scores.genericnessScore * 0.15
    + scores.formulaicEndingScore * 0.08
    + scores.semanticThinnessScore * 0.08
    + scores.toneMismatchScore * 0.07,
  );
}

export function getRiskLevel(score: number) {
  if (score >= 86) return "CRITICAL";
  if (score >= 71) return "RISK";
  if (score >= 51) return "HIGH";
  if (score >= 31) return "NORMAL";
  return "SAFE";
}
