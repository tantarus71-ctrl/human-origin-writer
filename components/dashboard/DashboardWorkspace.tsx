"use client";

import { useEffect, useMemo, useState } from "react";
import { Clipboard, Download, Feather, FileText, HelpCircle, Sparkles } from "lucide-react";
import { HighlightedSentence, patternLabel } from "@/components/HighlightedSentence";
import { detectPatterns } from "@/engines/analysis/patternDetector";
import { explainScores } from "@/engines/score/scoreExplanation";
import type { DashboardScores } from "@/types/analysis";
import type { DocumentType, TargetTone, TransformMode } from "@/types/document";
import { MinimalDashboardBar } from "./MinimalDashboardBar";
import { ModeSelectionCards } from "./ModeSelectionCards";

type RewriteResponse = {
  runId: string;
  documentId?: string;
  sentenceId?: string;
  chatgptRewrite: string;
  geminiValidation: {
    meaningPreservationScore: number;
    userInputReflectionScore: number;
    validationStatus: "PASS" | "REVIEW" | "FAIL";
  };
  consensus: {
    finalRewrite: string;
    finalScore: number;
    action: "PASS" | "ASK_USER" | "REWRITE" | "HUMAN_REVIEW";
  };
  qualityGate?: {
    rewriteQualityScore: number;
    humanOriginScore: number;
    canReachHundredBand: boolean;
    reasons: string[];
    blockers: string[];
  };
  businessPlanSummary?: {
    businessPlanScore: number;
    pptOutline?: PptOutline;
  };
};

type PptSlide = {
  slideNo: number;
  slideType: string;
  title: string;
  subtitle?: string;
  bullets: string[];
  speakerNotes: string;
  visualHint: string;
  layout: string;
};

type PptOutline = {
  deckTitle: string;
  recommendedFormat: "WIDE_16_9";
  designStyle: string;
  designTokens: {
    format: "WIDE_16_9";
    background: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    border: string;
    fontTitle: number;
    fontBody: number;
    radius: number;
    spacing: number;
  };
  slides: PptSlide[];
};

type SecondHumanizeResponse = {
  status: "PASS" | "REVIEW_REQUIRED";
  secondRewrite: string;
  scores: {
    aiDetectingScoreBefore: number;
    aiDetectingScoreAfter: number;
    aiDetectingScoreSecondAfter: number;
    humanOriginScoreBefore: number;
    humanOriginScoreAfter: number;
    humanOriginScoreSecondAfter: number;
    rewriteQualityScoreBefore: number;
    rewriteQualityScoreAfter: number;
    rewriteQualityScoreSecondAfter: number;
    meaningPreservationScore: number;
  };
  removedPatterns: string[];
  remainingPatterns: string[];
  message: string;
  qualityGate?: {
    rewriteQualityScore: number;
    humanOriginScore: number;
    canReachHundredBand: boolean;
    reasons: string[];
    blockers: string[];
  };
};

const officeTypes = [
  { value: "business_report", label: "보고서" },
  { value: "proposal", label: "제안서" },
  { value: "email", label: "이메일" },
  { value: "business_plan", label: "사업계획서" },
  { value: "marketing_copy", label: "마케팅 문안" },
] satisfies Array<{ value: DocumentType; label: string }>;

const literaryTypes = [
  { value: "poetry", label: "시" },
  { value: "prose", label: "산문" },
  { value: "essay", label: "에세이" },
  { value: "fiction", label: "소설" },
  { value: "memoir", label: "회고문" },
] satisfies Array<{ value: DocumentType; label: string }>;

const officeTones = [
  { value: "professional", label: "전문적으로" },
  { value: "concise", label: "간결하게" },
  { value: "plain", label: "쉽게" },
  { value: "persuasive", label: "설득력 있게" },
] satisfies Array<{ value: TargetTone; label: string }>;

const literaryTones = [
  { value: "calm", label: "담담하게" },
  { value: "lyrical", label: "서정적으로" },
  { value: "sharp", label: "선명하게" },
  { value: "dry", label: "건조하게" },
] satisfies Array<{ value: TargetTone; label: string }>;

const officeTypeValues = new Set<DocumentType>(officeTypes.map((item) => item.value));
const literaryTypeValues = new Set<DocumentType>(literaryTypes.map((item) => item.value));
const officeToneValues = new Set<TargetTone>(officeTones.map((item) => item.value));
const literaryToneValues = new Set<TargetTone>(literaryTones.map((item) => item.value));

const draftStorageKey = "human-origin-draft-text";
const targetLengthStorageKey = "human-origin-target-length";
const legacyDefaultDrafts = new Set([
  "나는 밤하늘을 보며 깊은 외로움을 느꼈다.",
  "AI 기술은 다양한 산업 분야에서 중요한 역할을 한다.",
  "?섎뒗 諛ㅽ븯?섏쓣 蹂대ŉ 源딆? ?몃줈????먭펷??",
  "AI 湲곗닠? ?ㅼ뼇???곗뾽 遺꾩빞?먯꽌 以묒슂????븷???쒕떎.",
]);

function cleanInitialDraft(value: string | null) {
  const text = value?.trim() ?? "";
  return legacyDefaultDrafts.has(text) ? "" : text;
}

const sampleText = {
  OFFICE: "AI 기술은 다양한 산업 분야에서 중요한 역할을 한다.",
  LITERARY: "나는 밤하늘을 보며 깊은 외로움을 느꼈다.",
};

const sampleResult = `나는 밤하늘을 오래 바라보았다.

도시는 잠들고,
창문 너머로 별빛만이 조용히 스며들었다.

어디에도 닿지 않는 마음이
하늘 끝까지 길을 잃는다.

그 고요 속에서,
나는 나의 작은 숨결을 듣는다.

외로움은 어둠이 아니었다.
그저 나를 더 또렷하게 비추는 빛이었다.`;

function actionLabel(action?: RewriteResponse["consensus"]["action"]) {
  if (action === "PASS") return "완료";
  if (action === "ASK_USER") return "추가 입력 권장";
  if (action === "REWRITE") return "재작성 권장";
  if (action === "HUMAN_REVIEW") return "검토 필요";
  return "대기";
}

function formatResultText(text: string, mode: TransformMode) {
  if (mode !== "LITERARY" || text.includes("\n")) return text;

  const sentences = text
    .split(/(?<=[.!?。！？다요죠까])\s+/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (sentences.length <= 1) return text;
  return sentences.join("\n\n");
}

function buildLengthRuleText(targetLength?: number) {
  if (!targetLength) return "비우면 자동 길이";
  const min = Math.max(1, Math.round(targetLength * 0.9));
  const max = Math.round(targetLength * 1.1);
  return `공백 포함 약 ${targetLength.toLocaleString("ko-KR")}자 · 변환 규칙 ${min.toLocaleString("ko-KR")}~${max.toLocaleString("ko-KR")}자`;
}

function buildResultLengthText(text: string, targetLength?: number) {
  const current = text.length.toLocaleString("ko-KR");
  if (!targetLength) return `결과 ${current}자`;
  const min = Math.max(1, Math.round(targetLength * 0.9));
  const max = Math.round(targetLength * 1.1);
  const inRange = text.length >= min && text.length <= max;
  return `결과 ${current}자 · 목표 ${targetLength.toLocaleString("ko-KR")}자 · 규칙 ${min.toLocaleString("ko-KR")}~${max.toLocaleString("ko-KR")}자${inRange ? " 충족" : ""}`;
}

export function DashboardWorkspace() {
  const [mode, setMode] = useState<TransformMode>("LITERARY");
  const [documentType, setDocumentType] = useState<DocumentType>("essay");
  const [targetTone, setTargetTone] = useState<TargetTone>("calm");
  const [text, setText] = useState(() => {
    if (typeof window === "undefined") return "";
    return cleanInitialDraft(window.localStorage.getItem(draftStorageKey));
  });
  const [extraInput, setExtraInput] = useState("");
  const [targetLength, setTargetLength] = useState(() => {
    if (typeof window === "undefined") return "500";
    return window.localStorage.getItem(targetLengthStorageKey) || "500";
  });
  const [result, setResult] = useState<RewriteResponse | null>(null);
  const [secondResult, setSecondResult] = useState<SecondHumanizeResponse | null>(null);
  const [thirdResult, setThirdResult] = useState<SecondHumanizeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSecondLoading, setIsSecondLoading] = useState(false);
  const [isThirdLoading, setIsThirdLoading] = useState(false);
  const [isPptLoading, setIsPptLoading] = useState(false);
  const [error, setError] = useState("");

  const isLiterary = mode === "LITERARY";
  const typeOptions = isLiterary ? literaryTypes : officeTypes;
  const toneOptions = isLiterary ? literaryTones : officeTones;
  const effectiveDocumentType = isLiterary
    ? literaryTypeValues.has(documentType) ? documentType : "essay"
    : officeTypeValues.has(documentType) ? documentType : "business_report";
  const effectiveTargetTone = isLiterary
    ? literaryToneValues.has(targetTone) ? targetTone : "calm"
    : officeToneValues.has(targetTone) ? targetTone : "professional";
  const resultText = formatResultText(
    thirdResult?.secondRewrite ||
      secondResult?.secondRewrite ||
      result?.consensus.finalRewrite ||
      result?.chatgptRewrite ||
      "",
    mode,
  );
  const parsedTargetLength = Number.parseInt(targetLength, 10);
  const requestTargetLength = Number.isFinite(parsedTargetLength)
    ? Math.max(50, Math.min(20000, parsedTargetLength))
    : undefined;
  const inputPatterns = useMemo(() => detectPatterns(text, { includeLiterary: isLiterary }), [isLiterary, text]);
  const inputExplanation = useMemo(() => explainScores({
    text,
    transformMode: mode,
    userAnswerText: extraInput,
  }), [extraInput, mode, text]);
  const currentExplanation = useMemo(() => explainScores({
    text: result ? resultText : text,
    transformMode: mode,
    userAnswerText: extraInput,
    meaningPreservationScore:
      thirdResult?.scores.meaningPreservationScore
      ?? secondResult?.scores.meaningPreservationScore
      ?? result?.geminiValidation.meaningPreservationScore
      ?? 91,
  }), [extraInput, mode, result, resultText, secondResult, text, thirdResult]);

  const dashboardScores = useMemo<DashboardScores>(() => {
    return {
      aiDetectingScore: inputExplanation.aiScore,
      averageAiPatternScore: inputPatterns.length
        ? Math.round(inputPatterns.reduce((sum, pattern) => sum + pattern.severity * 100, 0) / inputPatterns.length)
        : inputExplanation.aiScore,
      humanOriginScore: result?.qualityGate?.humanOriginScore ?? result?.geminiValidation.userInputReflectionScore ?? inputExplanation.humanScore,
      meaningPreservationScore: result ? result.geminiValidation.meaningPreservationScore : 91,
      rewriteQualityScore: result?.qualityGate?.rewriteQualityScore ?? result?.consensus.finalScore ?? null,
      riskLevel: inputExplanation.riskLevel,
      formulaMetrics: {
        highRiskSentenceRatio: inputPatterns.some((pattern) => pattern.severity >= 0.75) ? 100 : 0,
        globalRepetitionScore: Math.min(100, inputPatterns.length * 8),
        rhythmUniformityScore: inputPatterns.some((pattern) => pattern.patternType === "RHYTHM_UNIFORMITY") ? 80 : 20,
        styleShiftScore: inputPatterns.some((pattern) => ["TRANSLATIONESE", "FORMULAIC_ENDING"].includes(pattern.patternType)) ? 65 : 10,
        citationNeedRatio: inputPatterns.some((pattern) => ["LACK_OF_EVIDENCE", "CLAIM_PATTERN"].includes(pattern.patternType)) ? 75 : 8,
      },
    };
  }, [inputExplanation, inputPatterns, result]);

  const aiDetectingAfter = result
    ? Math.max(0, Math.round(dashboardScores.aiDetectingScore - dashboardScores.humanOriginScore * 0.5))
    : undefined;
  const humanOriginAfter = result?.qualityGate?.humanOriginScore ?? result?.geminiValidation.userInputReflectionScore;
  const rewriteQualityAfter = result?.qualityGate?.rewriteQualityScore ?? result?.consensus.finalScore;
  const qualityGateReasons = [
    ...(thirdResult?.qualityGate?.reasons ?? secondResult?.qualityGate?.reasons ?? result?.qualityGate?.reasons ?? []),
    ...(thirdResult?.qualityGate?.blockers ?? secondResult?.qualityGate?.blockers ?? result?.qualityGate?.blockers ?? []),
  ];
  const pptOutline = result?.businessPlanSummary?.pptOutline;
  const shouldShowSecondHumanize =
    Boolean(result) &&
    !secondResult &&
    ((aiDetectingAfter ?? 0) >= 40 || (humanOriginAfter ?? 0) < 75 || (rewriteQualityAfter ?? 0) < 80);

  useEffect(() => {
    window.localStorage.setItem(targetLengthStorageKey, targetLength || "500");
  }, [targetLength]);

  useEffect(() => {
    window.localStorage.setItem(draftStorageKey, text);
  }, [text]);

  function resetGeneratedOutput() {
    setResult(null);
    setSecondResult(null);
    setThirdResult(null);
    setError("");
  }

  function handleModeChange(nextMode: TransformMode) {
    setMode(nextMode);
    resetGeneratedOutput();
    if (nextMode === "LITERARY") {
      setDocumentType("essay");
      setTargetTone("calm");
    } else {
      setDocumentType("business_report");
      setTargetTone("professional");
    }
  }

  async function runRewrite() {
    if (!text.trim()) {
      setError("AI 초안을 입력해주세요.");
      return;
    }

    setIsLoading(true);
    setSecondResult(null);
    setThirdResult(null);
    setError("");

    try {
      const response = await fetch("/api/orchestrator/rewrite-validate", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          transformMode: mode,
          documentType: effectiveDocumentType,
          targetTone: effectiveTargetTone,
          originalText: text,
          targetLength: requestTargetLength,
          lengthMode: requestTargetLength ? "around" : undefined,
          datasetVersion: "v1.0.0-mvp",
          mode: "quality_first",
          userAnswers: extraInput.trim()
            ? [
                {
                  inputType: isLiterary ? "CENTER_SCENE" : "REAL_EXAMPLE",
                  answer: extraInput.trim(),
                },
              ]
            : [],
        }),
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || "변환 중 오류가 발생했습니다.");
      }

      setResult(json);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "변환 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyResult() {
    await navigator.clipboard.writeText(resultText);
  }

  async function copyPptOutline() {
    if (!pptOutline) return;
    await navigator.clipboard.writeText(JSON.stringify(pptOutline, null, 2));
  }

  function downloadPptOutline() {
    if (!pptOutline) return;
    const blob = new Blob([JSON.stringify(pptOutline, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "human-origin-business-plan-ppt-outline.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function downloadPptx() {
    if (!pptOutline) return;
    setIsPptLoading(true);
    setError("");
    try {
      const response = await fetch("/api/export/business-plan-pptx", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ pptOutline }),
      });

      if (!response.ok) {
        const json = await response.json().catch(() => null);
        throw new Error(json?.error || "PPTX 생성 중 오류가 발생했습니다.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "human-origin-business-plan.pptx";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "PPTX 생성 중 오류가 발생했습니다.");
    } finally {
      setIsPptLoading(false);
    }
  }

  async function runSecondHumanize() {
    if (!result) return;

    setIsSecondLoading(true);
    setThirdResult(null);
    setError("");

    try {
      const firstRewrite = result.consensus.finalRewrite || result.chatgptRewrite;
      const response = await fetch("/api/orchestrator/humanize-again", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          transformMode: mode,
          documentId: result.documentId,
          documentType: effectiveDocumentType,
          targetTone: effectiveTargetTone,
          originalText: text,
          firstRewrite,
          targetLength: requestTargetLength,
          lengthMode: requestTargetLength ? "around" : undefined,
          datasetVersion: "v1.0.0-mvp",
          userAnswers: extraInput.trim()
            ? [
                {
                  inputType: isLiterary ? "CENTER_SCENE" : "REAL_EXAMPLE",
                  answer: extraInput.trim(),
                },
              ]
            : [],
          remainingPatterns: inputPatterns.map((pattern) => pattern.patternType),
          currentScores: {
            aiDetectingScoreBefore: dashboardScores.aiDetectingScore,
            aiDetectingScoreAfter: aiDetectingAfter ?? dashboardScores.aiDetectingScore,
            humanOriginScoreBefore: dashboardScores.humanOriginScore,
            humanOriginScoreAfter: humanOriginAfter ?? dashboardScores.humanOriginScore,
            rewriteQualityScoreBefore: dashboardScores.rewriteQualityScore ?? dashboardScores.humanOriginScore,
            rewriteQualityScoreAfter: rewriteQualityAfter ?? dashboardScores.humanOriginScore,
            meaningPreservationScore: result.geminiValidation.meaningPreservationScore,
          },
          passLevel: "SECOND",
        }),
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || "2차 인간화 중 오류가 발생했습니다.");
      }

      setSecondResult(json);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "2차 인간화 중 오류가 발생했습니다.");
    } finally {
      setIsSecondLoading(false);
    }
  }

  async function runThirdHumanize() {
    if (!result || !secondResult) return;

    setIsThirdLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orchestrator/humanize-again", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          transformMode: mode,
          documentId: result.documentId,
          documentType: effectiveDocumentType,
          targetTone: effectiveTargetTone,
          originalText: text,
          firstRewrite: secondResult.secondRewrite,
          targetLength: requestTargetLength,
          lengthMode: requestTargetLength ? "around" : undefined,
          datasetVersion: "v1.0.0-mvp",
          passLevel: "THIRD",
          userAnswers: extraInput.trim()
            ? [
                {
                  inputType: isLiterary ? "CENTER_SCENE" : "REAL_EXAMPLE",
                  answer: extraInput.trim(),
                },
              ]
            : [],
          remainingPatterns: secondResult.remainingPatterns,
          currentScores: {
            aiDetectingScoreBefore: dashboardScores.aiDetectingScore,
            aiDetectingScoreAfter: secondResult.scores.aiDetectingScoreSecondAfter,
            humanOriginScoreBefore: dashboardScores.humanOriginScore,
            humanOriginScoreAfter: secondResult.scores.humanOriginScoreSecondAfter,
            rewriteQualityScoreBefore: dashboardScores.rewriteQualityScore ?? dashboardScores.humanOriginScore,
            rewriteQualityScoreAfter: secondResult.scores.rewriteQualityScoreSecondAfter,
            meaningPreservationScore: secondResult.scores.meaningPreservationScore,
          },
        }),
      });
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || "3차 정밀 인간화 중 오류가 발생했습니다.");
      }

      setThirdResult(json);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "3차 정밀 인간화 중 오류가 발생했습니다.");
    } finally {
      setIsThirdLoading(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-[1320px] px-5 py-6 sm:px-8">
      <ModeSelectionCards mode={mode} onModeChange={handleModeChange} />

      <div className="mt-6 grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
        <section className="dashboard-card rounded-xl p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
              <Feather size={21} />
            </span>
            <h2 className="text-xl font-semibold text-slate-950">입력</h2>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-600">
              {isLiterary ? "장르" : "문서 유형"}
              <select
                data-ho-document-type
                value={effectiveDocumentType}
                onChange={(event) => {
                  setDocumentType(event.target.value as DocumentType);
                  resetGeneratedOutput();
                }}
                className="h-12 rounded-lg border border-slate-200 bg-white px-4 text-base font-medium text-slate-950 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              >
                {typeOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2 text-sm font-semibold text-slate-600">
              {isLiterary ? "문체" : "톤"}
              <select
                data-ho-target-tone
                value={effectiveTargetTone}
                onChange={(event) => {
                  setTargetTone(event.target.value as TargetTone);
                  resetGeneratedOutput();
                }}
                className="h-12 rounded-lg border border-slate-200 bg-white px-4 text-base font-medium text-slate-950 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              >
                {toneOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 grid gap-2 text-sm font-semibold text-slate-600">
            목표 글자 수
            <div className="flex items-center gap-3">
              <input
                data-ho-target-length
                value={targetLength}
                onChange={(event) => {
                  const nextLength = event.target.value.replace(/\D/g, "").slice(0, 5);
                  setTargetLength(nextLength);
                  window.localStorage.setItem(targetLengthStorageKey, nextLength || "500");
                  resetGeneratedOutput();
                }}
                inputMode="numeric"
                placeholder="예: 500"
                className="h-12 w-40 rounded-lg border border-slate-200 bg-white px-4 text-base font-medium text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
              <span data-ho-length-hint className="text-sm font-medium text-slate-400">
                {buildLengthRuleText(requestTargetLength)}
              </span>
            </div>
          </label>

          <label className="mt-6 grid gap-3 text-base font-semibold text-slate-600">
            AI 초안 입력
            <div className="relative">
              <textarea
                data-ho-input
                value={text}
                onChange={(event) => {
                  const nextText = event.target.value.slice(0, 20000);
                  setText(nextText);
                  window.localStorage.setItem(draftStorageKey, nextText);
                  resetGeneratedOutput();
                }}
                placeholder="AI가 생성한 초안을 입력하세요."
                className="min-h-[188px] w-full resize-y rounded-lg border border-slate-200 bg-white px-5 py-4 text-base leading-8 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
              <span className="absolute bottom-4 right-4 text-sm text-slate-400">{text.length} / 20000</span>
            </div>
          </label>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-950">AI 의심 표현 하이라이트</h3>
              <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                {inputPatterns.length}개 감지
              </span>
            </div>
            <div className="mt-3 rounded-lg bg-slate-50 px-4 py-3">
              {inputPatterns.length ? (
                <HighlightedSentence
                  text={text}
                  patterns={inputPatterns}
                  className="whitespace-pre-wrap text-base leading-8 text-slate-900"
                />
              ) : (
                <p className="text-sm leading-7 text-slate-400">감지된 의심 표현이 없습니다.</p>
              )}
            </div>
            {inputPatterns.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {inputPatterns.map((pattern) => (
                  <span
                    key={pattern.id}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600"
                    title={`위험도 ${Math.round(pattern.severity * 100)}%`}
                  >
                    {pattern.matchedText}: {patternLabel(pattern.patternType)}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            data-ho-convert
            onClick={runRewrite}
            disabled={isLoading}
            className="mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-violet-600 text-lg font-semibold text-white shadow-sm shadow-violet-600/20 transition hover:bg-violet-700 disabled:bg-slate-400"
          >
            <Sparkles size={21} />
            {isLoading ? "HUMANAI 검토 중" : "변환 실행"}
          </button>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                <HelpCircle size={18} />
              </span>
              <h3 className="text-base font-semibold text-slate-950">
                {isLiterary ? "문학형 질문" : "사무형 질문"} <span className="font-normal text-slate-400">(선택)</span>
              </h3>
            </div>
            <textarea
              data-ho-extra
              value={extraInput}
              onChange={(event) => {
                setExtraInput(event.target.value.slice(0, 200));
                resetGeneratedOutput();
              }}
              placeholder={
                isLiterary
                  ? "더 살리고 싶은 감정이나 장면이 있다면 입력하세요."
                  : "구체 사례, 대상, 근거가 있다면 입력하세요."
              }
              className="mt-4 min-h-24 w-full resize-y rounded-lg border border-slate-200 px-4 py-3 text-base leading-7 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            />
            <p className="mt-1 text-right text-sm text-slate-400">{extraInput.length} / 200</p>
          </div>

          {error ? <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p> : null}
        </section>

        <section className="dashboard-card rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                <FileText size={21} />
              </span>
              <div>
                <h2 className="text-xl font-semibold text-slate-950">변환 결과</h2>
                <p className="mt-1 text-sm text-slate-400">
                  <span data-ho-run-label>
                  {result ? `실행 ID ${result.runId}` : "HUMANAI 답변 예시를 표시합니다."}
                  </span>
                </p>
                <p data-ho-result-length className="mt-1 text-xs font-medium text-slate-400">
                  {buildResultLengthText(resultText, requestTargetLength)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={copyResult}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-violet-300 hover:text-violet-700"
            >
              <Clipboard size={17} />
              복사
            </button>
          </div>

          <div className="mt-6 min-h-[508px] rounded-xl border border-violet-200 bg-[linear-gradient(145deg,#ffffff_0%,#fbf8ff_100%)] p-7">
            {isLoading || isSecondLoading || isThirdLoading ? (
              <div className="flex h-[440px] items-center justify-center text-base font-semibold text-violet-600">
                {isThirdLoading
                  ? "HUMANAI가 사용자 맥락과 문장 리듬을 3차로 정밀 조정하고 있습니다."
                  : isSecondLoading
                    ? "HUMANAI가 의심 AI 패턴을 한 번 더 정리하고 있습니다."
                    : "HUMANAI가 검토하고 있습니다."}
              </div>
            ) : (
              <p data-ho-result className="whitespace-pre-line text-lg leading-10 text-slate-950">{resultText}</p>
            )}
          </div>

          <div className="mt-4 rounded-xl border border-violet-100 bg-violet-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-950">인간화 변환 단계</p>
                <p data-ho-stage-message className="mt-1 text-xs leading-5 text-slate-500">
                  {thirdResult
                    ? "3차 정밀 인간화까지 완료되었습니다."
                    : secondResult
                      ? "2차 인간화가 완료되었습니다. 3차 정밀 인간화로 사용자 맥락과 문장 리듬을 더 강화할 수 있습니다."
                      : result
                        ? shouldShowSecondHumanize
                          ? "1차 결과에 남은 의심 패턴이 있습니다. 2차 인간화로 일반론과 기계적인 표현을 더 줄일 수 있습니다."
                          : "1차 결과가 준비되었습니다. 필요하면 2차 인간화로 더 자연스럽게 다듬을 수 있습니다."
                        : "먼저 변환 실행을 누르면 2차/3차 인간화가 활성화됩니다."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-ho-second
                  onClick={runSecondHumanize}
                  disabled={!result || isLoading || isSecondLoading || isThirdLoading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                >
                  <Sparkles size={17} />
                  {isSecondLoading ? "2차 인간화 중..." : secondResult ? "2차 다시 실행" : "2차 인간화"}
                </button>
                <button
                  type="button"
                  data-ho-third
                  onClick={runThirdHumanize}
                  disabled={!secondResult || isLoading || isSecondLoading || isThirdLoading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                >
                  <Sparkles size={17} />
                  {isThirdLoading ? "3차 정밀 변환 중..." : thirdResult ? "3차 다시 실행" : "3차 정밀 인간화"}
                </button>
              </div>
            </div>

            <div className="mt-3 grid gap-2 text-xs font-semibold text-slate-600 sm:grid-cols-3">
              <div className={`rounded-lg border px-3 py-2 ${result ? "border-violet-200 bg-white text-violet-700" : "border-slate-200 bg-white/70"}`}>
                1차 변환 {result ? "완료" : "대기"}
              </div>
              <div className={`rounded-lg border px-3 py-2 ${secondResult ? "border-violet-200 bg-white text-violet-700" : "border-slate-200 bg-white/70"}`}>
                2차 인간화 {secondResult ? "완료" : result ? "가능" : "대기"}
              </div>
              <div className={`rounded-lg border px-3 py-2 ${thirdResult ? "border-violet-200 bg-white text-violet-700" : "border-slate-200 bg-white/70"}`}>
                3차 정밀 인간화 {thirdResult ? "완료" : secondResult ? "가능" : "대기"}
              </div>
            </div>
          </div>

          <MinimalDashboardBar
            scores={dashboardScores}
            aiDetectingAfter={aiDetectingAfter}
            aiDetectingSecondAfter={
              thirdResult?.scores.aiDetectingScoreSecondAfter ?? secondResult?.scores.aiDetectingScoreSecondAfter
            }
            humanOriginAfter={humanOriginAfter}
            humanOriginSecondAfter={
              thirdResult?.scores.humanOriginScoreSecondAfter ?? secondResult?.scores.humanOriginScoreSecondAfter
            }
            rewriteQualitySecondAfter={
              thirdResult?.scores.rewriteQualityScoreSecondAfter ?? secondResult?.scores.rewriteQualityScoreSecondAfter
            }
            meaningPreservationAfter={
              thirdResult?.scores.meaningPreservationScore ?? secondResult?.scores.meaningPreservationScore
            }
            aiReasons={currentExplanation.aiReasons}
            humanReasons={currentExplanation.humanReasons}
            rewriteReasons={[...qualityGateReasons, ...currentExplanation.rewriteReasons]}
          />

          {pptOutline ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-950">PPT 제작 도구</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {pptOutline.deckTitle} · {pptOutline.slides.length}장 · {pptOutline.recommendedFormat}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={copyPptOutline}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-violet-300 hover:text-violet-700"
                  >
                    <Clipboard size={15} />
                    JSON 복사
                  </button>
                  <button
                    type="button"
                    onClick={downloadPptOutline}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-violet-600 px-3 text-xs font-semibold text-white transition hover:bg-violet-700"
                  >
                    <Download size={15} />
                    구성 JSON
                  </button>
                  <button
                    type="button"
                    onClick={downloadPptx}
                    disabled={isPptLoading}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-950 px-3 text-xs font-semibold text-white transition hover:bg-violet-700 disabled:bg-slate-300 disabled:text-slate-500"
                  >
                    <Download size={15} />
                    {isPptLoading ? "PPT 제작 중" : "PPT 다운로드"}
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {pptOutline.slides.slice(0, 4).map((slide) => (
                  <div
                    key={slide.slideNo}
                    className="aspect-video rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                    style={{ borderColor: pptOutline.designTokens.border }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-violet-600">
                        {String(slide.slideNo).padStart(2, "0")}
                      </span>
                      <span className="truncate text-[10px] font-medium text-slate-400">{slide.slideType}</span>
                    </div>
                    <h3 className="mt-3 line-clamp-2 text-base font-semibold leading-6 text-slate-950">
                      {slide.title}
                    </h3>
                    <ul className="mt-3 space-y-1.5">
                      {slide.bullets.slice(0, 3).map((bullet) => (
                        <li key={bullet} className="line-clamp-1 text-xs leading-5 text-slate-600">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 line-clamp-1 text-[11px] text-slate-400">{slide.layout}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-3 inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950">
            상태 <strong data-ho-status className="ml-2 text-violet-700">{actionLabel(result?.consensus.action)}</strong>
          </div>
        </section>
      </div>
    </section>
  );
}
