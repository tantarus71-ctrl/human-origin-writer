import type { DetectedPattern } from "@/types/sentence";

type PatternRule = {
  patternType: string;
  phrases: string[];
  severity: number;
};

type RegexRule = {
  patternType: string;
  regex: RegExp;
  severity: number;
};

const commonPatternRules: PatternRule[] = [
  {
    patternType: "GENERIC_EXPRESSION",
    phrases: [
      "다양한 산업 분야",
      "중요한 역할",
      "긍정적인 영향",
      "새로운 가능성",
      "전반적으로",
      "효과적인 결과",
      "가치를 제공",
      "시너지",
      "최적의",
    ],
    severity: 0.78,
  },
  {
    patternType: "ABSTRACT_PHRASE",
    phrases: [
      "효율성",
      "경쟁력",
      "생산성",
      "방향성",
      "가능성",
      "고도화",
      "최적화",
      "성장 동력",
      "혁신",
      "가치",
    ],
    severity: 0.66,
  },
  {
    patternType: "LACK_OF_EVIDENCE",
    phrases: [
      "기여할 수 있다",
      "향상시킬 수 있다",
      "강화할 수 있다",
      "효과적이다",
      "전망된다",
      "기대된다",
      "필요하다",
      "중요하다",
    ],
    severity: 0.72,
  },
  {
    patternType: "FORMULAIC_ENDING",
    phrases: [
      "할 수 있다",
      "것으로 보인다",
      "것이다",
      "필요가 있다",
      "중요한 과제다",
      "기대할 수 있다",
      "의미가 있다",
    ],
    severity: 0.58,
  },
  {
    patternType: "REPETITIVE_CONNECTOR",
    phrases: ["또한", "따라서", "이를 통해", "이러한", "종합적으로", "결론적으로", "더 나아가"],
    severity: 0.52,
  },
  {
    patternType: "CLAIM_PATTERN",
    phrases: ["반드시", "무조건", "완전히", "압도적으로", "획기적으로", "혁신적으로", "최고의"],
    severity: 0.78,
  },
];

const literaryPatternRules: PatternRule[] = [
  {
    patternType: "DIRECT_EMOTION_DECLARATION",
    phrases: [
      "깊은 외로움",
      "외로움을 느꼈다",
      "슬픔을 느꼈다",
      "그리움을 느꼈다",
      "불안을 느꼈다",
      "마음이 아팠다",
      "감정이 북받쳤다",
      "고독을 느꼈다",
    ],
    severity: 0.8,
  },
  {
    patternType: "CLICHE_EXPRESSION",
    phrases: [
      "말로 표현할 수 없는",
      "마음 깊이",
      "가슴 한편",
      "시간이 멈춘 듯",
      "눈물이 차올랐다",
      "별처럼 빛났다",
      "소중한 순간",
      "잊을 수 없는",
    ],
    severity: 0.72,
  },
  {
    patternType: "CLICHE_METAPHOR",
    phrases: [
      "아름다운 추억",
      "차가운 비",
      "어둠이 내려앉았다",
      "별들이 속삭였다",
      "바람이 위로했다",
      "유리처럼 깨끗하다",
    ],
    severity: 0.68,
  },
  {
    patternType: "OVERLY_PRETTY_SENTENCE",
    phrases: ["아름다운", "찬란한", "영원한", "눈부신", "고요한 속삭임", "빛나는 순간"],
    severity: 0.62,
  },
  {
    patternType: "SENSORY_CLICHE",
    phrases: ["온기가 사라진", "소름이 스친다", "피부를 가르고", "차가운 공기", "독이 퍼진다"],
    severity: 0.64,
  },
];

const officePatternRules: PatternRule[] = [
  {
    patternType: "OFFICE_VAGUE_ACTION",
    phrases: ["적용해야 한다", "검토해야 한다", "관리해야 한다", "추진해야 한다", "개선해야 한다"],
    severity: 0.62,
  },
  {
    patternType: "OFFICE_MISSING_OWNER",
    phrases: ["담당자가", "관련 부서가", "조직이", "기업이", "사용자가"],
    severity: 0.5,
  },
];

const regexRules: RegexRule[] = [
  {
    patternType: "TRANSLATIONESE",
    regex: /[가-힣]+에\s?있어서|[가-힣]+에\s?대한|기반으로|관점에서|측면에서/g,
    severity: 0.58,
  },
  {
    patternType: "WEAK_SPECIFICITY",
    regex: /어떤|여러|많은|다양한|중요한|효과적인|적절한|충분한/g,
    severity: 0.55,
  },
  {
    patternType: "OVERUSED_ADVERB",
    regex: /매우|정말|아주|깊이|크게|더욱|계속|서서히|조용히/g,
    severity: 0.48,
  },
  {
    patternType: "DIRECT_EMOTION_DECLARATION",
    regex: /(외로움|슬픔|그리움|불안|고독|상실감|허무함|두려움|쓸쓸함)(을|를)?\s*(느꼈|느낀|느끼|겪었|마주했)/g,
    severity: 0.82,
  },
  {
    patternType: "AWKWARD_IMAGE_CHAIN",
    regex: /(피부를\s*가르|독이\s*퍼지|유리처럼\s*깨|온기.*사라지|소름.*스치)/g,
    severity: 0.72,
  },
];

function findPhraseMatches(sentence: string, rule: PatternRule, phrase: string): DetectedPattern[] {
  const matches: DetectedPattern[] = [];
  let startIndex = sentence.indexOf(phrase);

  while (startIndex !== -1) {
    matches.push({
      id: `${rule.patternType}_${startIndex}_${startIndex + phrase.length}`,
      patternType: rule.patternType,
      matchedText: phrase,
      severity: rule.severity,
      startOffset: startIndex,
      endOffset: startIndex + phrase.length,
    });
    startIndex = sentence.indexOf(phrase, startIndex + phrase.length);
  }

  return matches;
}

function findRegexMatches(sentence: string, rule: RegexRule): DetectedPattern[] {
  const matches: DetectedPattern[] = [];
  const regex = new RegExp(rule.regex.source, rule.regex.flags.includes("g") ? rule.regex.flags : `${rule.regex.flags}g`);
  let match = regex.exec(sentence);

  while (match) {
    const matchedText = match[0];
    matches.push({
      id: `${rule.patternType}_${match.index}_${match.index + matchedText.length}`,
      patternType: rule.patternType,
      matchedText,
      severity: rule.severity,
      startOffset: match.index,
      endOffset: match.index + matchedText.length,
    });
    match = regex.exec(sentence);
  }

  return matches;
}

function detectRhythmUniformity(text: string): DetectedPattern[] {
  const sentences = text
    .split(/(?<=[.!?。]|다\.|요\.)\s+/)
    .map((item) => item.trim())
    .filter(Boolean);
  if (sentences.length < 4) return [];

  const lengths = sentences.map((sentence) => sentence.length);
  const average = lengths.reduce((sum, length) => sum + length, 0) / lengths.length;
  const variance = lengths.reduce((sum, length) => sum + Math.abs(length - average), 0) / lengths.length;
  if (variance > 10) return [];

  return [{
    id: "RHYTHM_UNIFORMITY_0",
    patternType: "RHYTHM_UNIFORMITY",
    matchedText: sentences[0].slice(0, Math.min(24, sentences[0].length)),
    severity: 0.56,
    startOffset: 0,
    endOffset: Math.min(24, sentences[0].length),
  }];
}

function detectRepetition(text: string): DetectedPattern[] {
  const matches: DetectedPattern[] = [];
  const seen = new Map<string, number>();
  const words = Array.from(text.matchAll(/[가-힣A-Za-z]{2,}/g));

  for (const match of words) {
    const word = match[0];
    if (word.length < 3) continue;
    const count = seen.get(word) ?? 0;
    seen.set(word, count + 1);
    if (count === 2 && match.index !== undefined) {
      matches.push({
        id: `WORD_REPETITION_${match.index}`,
        patternType: "WORD_REPETITION",
        matchedText: word,
        severity: 0.5,
        startOffset: match.index,
        endOffset: match.index + word.length,
      });
    }
  }

  return matches.slice(0, 12);
}

function removeOverlaps(patterns: DetectedPattern[]) {
  const accepted: DetectedPattern[] = [];
  const sorted = [...patterns].sort((a, b) => {
    if (a.startOffset !== b.startOffset) return a.startOffset - b.startOffset;
    return (b.endOffset - b.startOffset) - (a.endOffset - a.startOffset);
  });

  for (const pattern of sorted) {
    const overlaps = accepted.some((acceptedPattern) =>
      pattern.startOffset < acceptedPattern.endOffset && pattern.endOffset > acceptedPattern.startOffset,
    );
    if (!overlaps) accepted.push(pattern);
  }

  return accepted;
}

export function detectPatterns(sentence: string, options?: { includeLiterary?: boolean }) {
  const phraseRules = options?.includeLiterary
    ? [...commonPatternRules, ...literaryPatternRules]
    : [...commonPatternRules, ...officePatternRules];
  const phraseDetected = phraseRules.flatMap((rule) =>
    rule.phrases.flatMap((phrase) => findPhraseMatches(sentence, rule, phrase)),
  );
  const regexDetected = regexRules.flatMap((rule) => findRegexMatches(sentence, rule));

  return removeOverlaps([
    ...phraseDetected,
    ...regexDetected,
    ...detectRepetition(sentence),
    ...detectRhythmUniformity(sentence),
  ]).map((pattern, index) => ({
    ...pattern,
    id: `pattern_${index + 1}`,
  }));
}
