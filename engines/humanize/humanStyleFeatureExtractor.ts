import type { TransformMode } from "@/types/document";

export type HumanStyleFeatures = {
  concreteness: number;
  userExperience: number;
  authorJudgment: number;
  rhythm: number;
  abstractionReduction: number;
  formulaicEndingReduction: number;
  realism: number;
  readerAwareness: number;
  redundancyRemoval: number;
  styleConsistency: number;
  scene: number;
  sensory: number;
  emotionalSubtext: number;
  silenceSpace: number;
  metaphorFreshness: number;
  authorialVoice: number;
  characterAction: number;
  endingResonance: number;
};

const abstractWords = /(효율성|경쟁력|가치|가능성|중요|전략|최적|혁신|다양한|기여|역할|성장|방향성|시너지)/g;
const formulaicEndings = /(필요하다|중요하다|기대된다|요구된다|기여한다|할 수 있다|것으로 보인다|전망된다)/g;
const sensoryWords = /(빛|소리|냄새|공기|손|창문|밤|바람|비|온도|그늘|먼지|문|발|숨|눈|어둠|별|달|차가운|따뜻한)/g;
const judgmentWords = /(다만|물론|반면|내가 보기엔|쉽게 말하면|먼저|조건|한계|확인해야|판단|생각했다|느꼈다)/g;
const concreteSignals = /(업무|고객|문의|보고서|현장|담당자|시간|순서|데이터|문서|창문|밤|바람|문장|사례|숫자|회의|메일|제안)/g;
const readerSignals = /(독자|상대|고객|담당자|읽는 사람|먼저|확인|조건|한계|대상|상황)/g;
const actionSignals = /(보았다|섰다|걸었다|멈췄다|들었다|적었다|확인했다|정리했다|나누었다|바라보았다|기다렸다|돌아섰다)/g;
const clicheMetaphors = /(별처럼 빛|마음 깊이|가슴 한편|시간이 멈춘|말로 표현할 수 없는|바람이 위로|어둠이 내려앉)/g;

function count(text: string, pattern: RegExp) {
  return text.match(pattern)?.length ?? 0;
}

function clamp(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function sentenceParts(text: string) {
  return text.split(/(?<=[.!?。]|다\.|요\.)\s+/).map((sentence) => sentence.trim()).filter(Boolean);
}

function rhythmScore(text: string) {
  const sentences = sentenceParts(text);
  if (sentences.length <= 1) return clamp(48 + Math.min(22, text.length / 8));
  const lengths = sentences.map((sentence) => sentence.length);
  const average = lengths.reduce((sum, length) => sum + length, 0) / lengths.length;
  const variance = lengths.reduce((sum, length) => sum + Math.abs(length - average), 0) / lengths.length;
  const endingDiversity = new Set(sentences.map((sentence) => sentence.slice(-5))).size;
  return clamp(52 + endingDiversity * 7 + Math.min(18, variance * 1.2) - Math.abs(average - 42) * 0.25);
}

export function extractHumanStyleFeatures(input: {
  text: string;
  transformMode: TransformMode;
  userAnswerText?: string;
}): HumanStyleFeatures {
  const text = input.text.trim();
  const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const abstractCount = count(text, abstractWords);
  const formulaicCount = count(text, formulaicEndings);
  const sensoryCount = count(text, sensoryWords);
  const judgmentCount = count(text, judgmentWords);
  const concreteCount = count(text, concreteSignals);
  const readerCount = count(text, readerSignals);
  const actionCount = count(text, actionSignals);
  const clicheCount = count(text, clicheMetaphors);
  const hasUserAnswer = Boolean(input.userAnswerText?.trim());
  const words = text.match(/[가-힣A-Za-z0-9]{2,}/g) ?? [];
  const repeatedWords = words.length - new Set(words).size;

  return {
    concreteness: clamp(34 + concreteCount * 9 + sensoryCount * 3 - abstractCount * 4),
    userExperience: clamp(hasUserAnswer ? 78 : 42 + Math.min(24, actionCount * 5 + judgmentCount * 4)),
    authorJudgment: clamp(34 + judgmentCount * 12 + (hasUserAnswer ? 8 : 0)),
    rhythm: rhythmScore(text),
    abstractionReduction: clamp(90 - abstractCount * 8),
    formulaicEndingReduction: clamp(90 - formulaicCount * 12),
    realism: clamp(38 + concreteCount * 7 + sensoryCount * 5),
    readerAwareness: clamp(42 + readerCount * 9),
    redundancyRemoval: clamp(88 - repeatedWords * 4),
    styleConsistency: clamp(58 + Math.min(25, lines.length * 3) - formulaicCount * 2),
    scene: clamp(input.transformMode === "LITERARY" ? 34 + sensoryCount * 8 + actionCount * 4 : 34 + concreteCount * 5),
    sensory: clamp(28 + sensoryCount * 10),
    emotionalSubtext: clamp(42 + count(text, /(조용|한동안|말하지|가만|아직|남아|스며|기다|멈추)/g) * 8 + judgmentCount * 3),
    silenceSpace: clamp(40 + lines.filter((line) => line.length < 22).length * 7),
    metaphorFreshness: clamp(82 - clicheCount * 15),
    authorialVoice: clamp(42 + judgmentCount * 9 + actionCount * 3 + (hasUserAnswer ? 10 : 0)),
    characterAction: clamp(32 + actionCount * 9),
    endingResonance: clamp(lines.length ? 48 + Math.min(32, lines[lines.length - 1].length) - clicheCount * 4 : 45),
  };
}
