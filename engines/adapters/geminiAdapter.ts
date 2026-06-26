import type { ModelAdapter, ModelAnalyzeInput, ModelJudgeResult, ModelRewriteInput } from "./modelAdapter.types";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function readEnvFileValue(name: string) {
  try {
    const envText = readFileSync(join(process.cwd(), ".env"), "utf8");
    const match = envText.match(new RegExp(`^${name}=(.*)$`, "m"));
    return match?.[1]?.trim().replace(/^"|"$/g, "");
  } catch {
    return undefined;
  }
}

const GEMINI_MODEL = readEnvFileValue("GEMINI_MODEL") || process.env.GEMINI_MODEL || "gemini-2.5-flash";

function clamp(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function safeJsonParse<T>(text: string, fallback: T): T {
  try {
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");
    const cleaned = jsonStart >= 0 && jsonEnd >= jsonStart ? text.slice(jsonStart, jsonEnd + 1) : text;
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

function hasPotentialOverclaim(text: string) {
  return /(반드시|완전|무조건|즉시|혁신적|압도적|300%|업계 최고|문제없이)/.test(text);
}

function missingUserInputs(input: ModelRewriteInput, rewrite: string) {
  return input.userAnswers
    .filter((answer) => answer.answer && !rewrite.includes(answer.answer.slice(0, Math.min(8, answer.answer.length))))
    .map((answer) => answer.inputType);
}

function fallbackAnalyze(input: ModelAnalyzeInput): ModelJudgeResult {
  const failurePenalty = input.retrievedContext.failureCases.length ? 4 : 0;
  const additionalProblems = hasPotentialOverclaim(input.text) ? ["CLAIM_OVERREACH"] : [];
  const score = clamp(input.ruleResult.score + additionalProblems.length * 8 + failurePenalty);

  return {
    model: "gemini",
    transformMode: input.transformMode,
    score,
    problemTypes: [...new Set([...input.ruleResult.problemTypes, ...additionalProblems])],
    questions: additionalProblems.length
      ? [{ inputType: "EVIDENCE", questionText: "강한 주장과 연결되는 근거가 있습니까?" }]
      : input.ruleResult.questions.slice(0, 2),
    validation: {
      meaningPreservationScore: hasPotentialOverclaim(input.text) ? 82 : 91,
      userInputReflectionScore: 76,
      unsupportedFactAdded: false,
      overclaimAdded: hasPotentialOverclaim(input.text),
    },
    confidence: clamp(74 + input.retrievedContext.failureCases.length * 2),
    notes: ["Mock fallback: GEMINI_API_KEY가 없거나 Gemini 응답 파싱에 실패했습니다."],
    retrievedContextIds: input.retrievedContext.failureCases.map((item) => item.id).slice(0, 8),
  };
}

function fallbackValidate(input: ModelRewriteInput & { rewrite: string }): ModelJudgeResult {
  const missing = missingUserInputs(input, input.rewrite);
  const overclaimAdded = hasPotentialOverclaim(input.rewrite) && !hasPotentialOverclaim(input.originalText);
  const meaningPreservationScore = clamp(92 - missing.length * 7 - (overclaimAdded ? 18 : 0));
  const userInputReflectionScore = clamp(88 - missing.length * 12);
  const validationStatus = meaningPreservationScore < 85 || overclaimAdded
    ? "FAIL"
    : userInputReflectionScore < 70
      ? "REVIEW"
      : "PASS";

  return {
    model: "gemini",
    transformMode: input.transformMode,
    score: clamp((meaningPreservationScore + userInputReflectionScore) / 2),
    problemTypes: overclaimAdded ? ["CLAIM_OVERREACH"] : [],
    questions: missing.map((inputType) => ({
      inputType,
      questionText: `${inputType} 답변의 핵심이 재작성문에 충분히 반영되지 않았습니다. 더 구체적으로 적어주세요.`,
    })),
    validation: {
      meaningPreservationScore,
      userInputReflectionScore,
      unsupportedFactAdded: false,
      overclaimAdded,
    },
    confidence: validationStatus === "PASS" ? 88 : 72,
    notes: [
      `Mock Gemini validationStatus=${validationStatus}`,
      missing.length ? `Missing user inputs: ${missing.join(", ")}` : "User inputs are reflected enough.",
    ],
  };
}

async function callGeminiJson(system: string, payload: unknown) {
  const apiKey = readEnvFileValue("GEMINI_API_KEY") || process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${system}\n\nINPUT_JSON:\n${JSON.stringify(payload)}` }],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
          },
        }),
      },
    );

    if (!response.ok) return null;
    const json = await response.json();
    return json?.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export const geminiAdapter: ModelAdapter = {
  async analyze(input: ModelAnalyzeInput): Promise<ModelJudgeResult> {
    const fallback = fallbackAnalyze(input);
    const content = await callGeminiJson(
      [
        "You are Gemini inside Human-Origin Writing System.",
        "Role: validator, skeptical reviewer, omission detector, overclaim detector.",
        "Return only JSON matching: { score:number, problemTypes:string[], questions:{inputType:string,questionText:string}[], validation:{meaningPreservationScore:number,userInputReflectionScore:number,unsupportedFactAdded:boolean,overclaimAdded:boolean}, confidence:number, notes:string[] }.",
        "Korean text must remain valid UTF-8 Korean.",
      ].join("\n"),
      {
        transformMode: input.transformMode,
        documentType: input.documentType,
        targetTone: input.targetTone,
        text: input.text,
        ruleResult: input.ruleResult,
        retrievedContext: input.retrievedContext,
      },
    );
    if (!content) return fallback;
    const parsed = safeJsonParse(content, fallback);

    return {
      ...fallback,
      ...parsed,
      model: "gemini",
      transformMode: input.transformMode,
      score: clamp(parsed.score ?? fallback.score),
      confidence: clamp(parsed.confidence ?? fallback.confidence),
      retrievedContextIds: fallback.retrievedContextIds,
    };
  },

  async rewrite(input: ModelRewriteInput): Promise<ModelJudgeResult> {
    return fallbackValidate({ ...input, rewrite: input.originalText });
  },

  async validate(input: ModelRewriteInput & { rewrite: string }): Promise<ModelJudgeResult> {
    const fallback = fallbackValidate(input);
    const content = await callGeminiJson(
      [
        "You are Gemini inside Human-Origin Writing System.",
        "Role: skeptical second reviewer. Validate ChatGPT rewrite and produce actionable repair feedback.",
        "Return only JSON matching: { score:number, problemTypes:string[], questions:{inputType:string,questionText:string}[], validation:{meaningPreservationScore:number,userInputReflectionScore:number,unsupportedFactAdded:boolean,overclaimAdded:boolean}, confidence:number, notes:string[] }.",
        "Judge against originalText and userAnswers only. retrievedContext is not factual evidence.",
        "Flag unsupportedFactAdded when the rewrite introduces new concrete events, memories, places, people, numbers, organizations, or causal claims not present in originalText/userAnswers.",
        "Flag overclaimAdded when the rewrite intensifies claims beyond the source. For literary writing, new sensory texture is acceptable, but new biographical facts are not.",
        "notes must include concise repair instructions when validation is not PASS-worthy.",
        "Korean text must remain valid UTF-8 Korean.",
      ].join("\n"),
      {
        transformMode: input.transformMode,
        documentType: input.documentType,
        targetTone: input.targetTone,
        originalText: input.originalText,
        rewrite: input.rewrite,
        userAnswers: input.userAnswers,
        retrievedContext: input.retrievedContext,
      },
    );
    if (!content) return fallback;
    const parsed = safeJsonParse(content, fallback);

    return {
      ...fallback,
      ...parsed,
      model: "gemini",
      transformMode: input.transformMode,
      score: clamp(parsed.score ?? fallback.score),
      confidence: clamp(parsed.confidence ?? fallback.confidence),
    };
  },
};
