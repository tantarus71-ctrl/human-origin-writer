import { detectPatterns } from "@/engines/analysis/patternDetector";
import type { FailureLabel, LearningScores, TransformationLearningInput, UserAction } from "./learningTypes";

function add(labels: FailureLabel[], label: FailureLabel) {
  if (!labels.some((item) => item.errorType === label.errorType)) labels.push(label);
}

function commonFailures(input: {
  scores: LearningScores;
  validationStatus?: string;
  unsupportedFactAdded?: boolean;
  overclaimAdded?: boolean;
  userAction: UserAction;
}) {
  const labels: FailureLabel[] = [];
  if ((input.scores.meaningPreservationScore ?? 100) < 85) {
    add(labels, {
      errorType: "MEANING_DISTORTION",
      errorGroup: "COMMON",
      severity: 0.9,
      detectedBy: "SCORE",
      explanation: "의미 보존 점수가 기준보다 낮습니다.",
      recommendedFix: "원문 핵심 의미와 사실 관계를 먼저 고정한 뒤 문체만 다시 조정합니다.",
    });
  }
  if ((input.scores.aiDetectingAfter ?? 0) > 50) {
    add(labels, {
      errorType: "AI_PATTERN_REMAINED",
      errorGroup: "COMMON",
      severity: 0.72,
      detectedBy: "SCORE",
      explanation: "추상어, 상투 표현, 균일한 문장 패턴이 남아 있습니다.",
      recommendedFix: "구체 장면, 근거, 사용자 경험을 문장 안에 반영합니다.",
    });
  }
  if ((input.scores.humanOriginAfter ?? 100) < 75) {
    add(labels, {
      errorType: "LOW_HUMAN_ORIGIN",
      errorGroup: "COMMON",
      severity: 0.76,
      detectedBy: "SCORE",
      explanation: "사람의 근거, 경험, 판단, 정서 반영이 부족합니다.",
      recommendedFix: "사용자 답변에서 장소, 대상, 판단 근거, 감각을 더 끌어옵니다.",
    });
  }
  if ((input.scores.genreCompletionScore ?? 100) < 85) {
    add(labels, {
      errorType: "LOW_COMPLETION_SCORE",
      errorGroup: "COMMON",
      severity: 0.7,
      detectedBy: "SCORE",
      explanation: "장르별 완성도 게이트 기준을 통과하지 못했습니다.",
      recommendedFix: "장르 구조와 필수 기법을 보강한 뒤 다시 검사합니다.",
    });
  }
  if ((input.scores.rewriteQualityScore ?? 100) < 90) {
    add(labels, {
      errorType: "LOW_REWRITE_QUALITY",
      errorGroup: "COMMON",
      severity: (input.scores.rewriteQualityScore ?? 100) < 80 ? 0.68 : 0.52,
      detectedBy: "SCORE",
      explanation: "재작성 품질 점수가 낮습니다.",
      recommendedFix: "문장 흐름, 구체성, 사용자 입력 반영을 함께 보정합니다.",
    });
  }
  if (input.unsupportedFactAdded) {
    add(labels, {
      errorType: "UNSUPPORTED_FACT",
      errorGroup: "COMMON",
      severity: 0.95,
      detectedBy: "JUDGE",
      explanation: "원문이나 사용자 입력에 없는 사실이 추가되었습니다.",
      recommendedFix: "새 사실, 수치, 고유명사를 제거하고 제공된 정보만 사용합니다.",
    });
  }
  if (input.overclaimAdded) {
    add(labels, {
      errorType: "OVERCLAIM_ADDED",
      errorGroup: "COMMON",
      severity: 0.86,
      detectedBy: "JUDGE",
      explanation: "효과나 의미가 과장되었습니다.",
      recommendedFix: "검증 가능한 수준의 표현으로 낮춥니다.",
    });
  }
  if (input.validationStatus === "FAIL") {
    add(labels, {
      errorType: "JUDGE_FAIL",
      errorGroup: "COMMON",
      severity: 0.9,
      detectedBy: "JUDGE",
      explanation: "검증 단계에서 실패 판정을 받았습니다.",
      recommendedFix: "검증 피드백을 우선 반영해 재작성합니다.",
    });
  }
  if (input.userAction === "REJECTED" || input.userAction === "REWRITE_REQUESTED") {
    add(labels, {
      errorType: input.userAction,
      errorGroup: "COMMON",
      severity: 0.82,
      detectedBy: "USER",
      explanation: "사용자가 결과를 거절했거나 재작성을 요청했습니다.",
      recommendedFix: "사용자 행동 로그와 수정 내용을 비교해 질문과 프롬프트를 개선합니다.",
    });
  }
  return labels;
}

function officeFailures(text: string) {
  const labels: FailureLabel[] = [];
  if (/중요한 역할|기여|향상|효율|경쟁력|다양한/.test(text)) {
    add(labels, {
      errorType: "OFFICE_GENERIC_REMAINED",
      errorGroup: "OFFICE",
      severity: 0.68,
      detectedBy: "RULE",
      explanation: "사무 문서에 일반론 또는 추상어가 남아 있습니다.",
      recommendedFix: "업무 대상, 실행 항목, 기대 결과를 구체화합니다.",
    });
  }
  if (!/근거|사례|데이터|기록|기준|확인|측정|비교/.test(text)) {
    add(labels, {
      errorType: "OFFICE_NO_EVIDENCE",
      errorGroup: "OFFICE",
      severity: 0.64,
      detectedBy: "RULE",
      explanation: "판단 근거가 부족합니다.",
      recommendedFix: "근거, 사례, 확인 기준을 문장 안에 넣습니다.",
    });
  }
  if (!/실행|담당|일정|조치|확인|진행|적용|검토/.test(text)) {
    add(labels, {
      errorType: "OFFICE_NO_EXECUTION",
      errorGroup: "OFFICE",
      severity: 0.62,
      detectedBy: "RULE",
      explanation: "실행 가능한 다음 행동이 약합니다.",
      recommendedFix: "담당자, 일정, 조치, 확인 절차를 분리해 적습니다.",
    });
  }
  return labels;
}

function literaryFailures(text: string, genre?: string) {
  const labels: FailureLabel[] = [];
  const patterns = detectPatterns(text, { includeLiterary: true });
  if (patterns.some((pattern) => pattern.patternType.includes("DIRECT_EMOTION"))) {
    add(labels, {
      errorType: "LITERARY_DIRECT_EMOTION",
      errorGroup: "LITERARY",
      severity: 0.74,
      detectedBy: "RULE",
      explanation: "감정이 장면보다 직접 설명되고 있습니다.",
      recommendedFix: "감정명사를 사물, 행동, 침묵, 감각으로 바꿉니다.",
    });
  }
  if (patterns.some((pattern) => pattern.patternType.includes("CLICHE")) || /마음 깊이|아름다운|별처럼|바람처럼/.test(text)) {
    add(labels, {
      errorType: "LITERARY_CLICHE",
      errorGroup: "LITERARY",
      severity: 0.7,
      detectedBy: "RULE",
      explanation: "진부한 표현이나 익숙한 비유가 감지되었습니다.",
      recommendedFix: "개별 장면에서만 나올 수 있는 사물과 움직임으로 대체합니다.",
    });
  }
  if (!/창|문|손|발|컵|의자|거리|빛|소리|냄새|하늘|밤|바람/.test(text)) {
    add(labels, {
      errorType: "LITERARY_NO_SCENE",
      errorGroup: "LITERARY",
      severity: 0.66,
      detectedBy: "RULE",
      explanation: "장면을 구성하는 사물과 공간이 부족합니다.",
      recommendedFix: "장소, 사물, 몸의 움직임을 한두 개 이상 넣습니다.",
    });
  }
  if (genre === "fiction" || genre === "novel" || genre === "short_story") {
    if (!/원했다|바랐다|망설|붙잡|돌아|말했다|물었다|걸었다/.test(text)) {
      add(labels, {
        errorType: "FICTION_NO_DESIRE",
        errorGroup: "FICTION",
        severity: 0.66,
        detectedBy: "RULE",
        explanation: "인물의 욕망이나 행동 압력이 약합니다.",
        recommendedFix: "인물이 원하는 것과 망설이는 행동을 장면으로 보강합니다.",
      });
    }
  }
  if (genre === "essay" && !/나는|내가|문득|그때|지금|돌아보/.test(text)) {
    add(labels, {
      errorType: "ESSAY_NO_PERSONAL_EXPERIENCE",
      errorGroup: "ESSAY",
      severity: 0.66,
      detectedBy: "RULE",
      explanation: "에세이에 개인 경험의 출발점이 약합니다.",
      recommendedFix: "구체적인 개인 장면에서 생각의 변화로 이어지게 만듭니다.",
    });
  }
  if (genre === "memoir" && !/그때|돌아보|기억|지금|오래|어릴/.test(text)) {
    add(labels, {
      errorType: "MEMOIR_NO_MEMORY_SCENE",
      errorGroup: "MEMOIR",
      severity: 0.66,
      detectedBy: "RULE",
      explanation: "회고록의 과거 기억 장면이 부족합니다.",
      recommendedFix: "과거의 장소, 사물, 현재의 해석을 함께 배치합니다.",
    });
  }
  return labels;
}

export function classifyTransformationFailures(input: TransformationLearningInput) {
  const userAction = input.userAction ?? "GENERATED";
  const labels = commonFailures({
    scores: input.scores,
    validationStatus: input.validation?.validationStatus,
    unsupportedFactAdded: input.validation?.unsupportedFactAdded,
    overclaimAdded: input.validation?.overclaimAdded,
    userAction,
  });
  const text = input.finalText ?? input.secondRewrite ?? input.firstRewrite ?? input.originalText;
  if (input.transformMode === "OFFICE") {
    officeFailures(text).forEach((label) => add(labels, label));
  } else {
    literaryFailures(text, input.genre).forEach((label) => add(labels, label));
  }
  return labels;
}
