import { openai, openaiApiKey } from "@/lib/openai";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { buildFictionTechniquePrompt } from "@/engines/fiction/fictionTechniqueReference";
import { buildGenreTechniquePrompt } from "@/engines/genre/genreTechniquePromptBuilder";
import { buildCompletionPrompt } from "@/engines/literary/completion/techniquePlanner";
import { buildLiteraryMasterFeaturePrompt } from "@/engines/literary/literaryMasterFeatureReference";
import { buildBusinessPlanDatasetHub } from "@/engines/business-plan/businessPlanDatasetHub";
import { buildBusinessPlanPrompt } from "@/engines/office/businessPlanBuilder";
import { buildPoetryTechniquePrompt } from "@/engines/poetry/poetryTechniqueReference";
import type { ModelAdapter, ModelAnalyzeInput, ModelJudgeResult, ModelRewriteInput } from "./modelAdapter.types";

const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const execFileAsync = promisify(execFile);

function clamp(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function safeJsonParseWithStatus<T>(text: string, fallback: T) {
  try {
    const trimmed = text.trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const jsonStart = trimmed.indexOf("{");
    const jsonEnd = trimmed.lastIndexOf("}");
    const cleaned = jsonStart >= 0 && jsonEnd >= jsonStart ? trimmed.slice(jsonStart, jsonEnd + 1) : trimmed;
    return { parsed: JSON.parse(cleaned) as T, ok: true };
  } catch {
    return { parsed: fallback, ok: false };
  }
}

function buildQuestions(input: ModelAnalyzeInput) {
  const merged = [
    ...input.ruleResult.questions,
    ...input.retrievedContext.questionTemplates.map((question) => ({
      inputType: question.inputType,
      questionText: question.questionText,
    })),
  ];
  const seen = new Set<string>();

  return merged.filter((question) => {
    const key = `${question.inputType}:${question.questionText}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 5);
}

function fallbackAnalyze(input: ModelAnalyzeInput): ModelJudgeResult {
  const datasetBoost = Math.min(10, input.retrievedContext.rewritePairs.length + input.retrievedContext.questionTemplates.length);
  const score = clamp(input.ruleResult.score + datasetBoost - 4);

  return {
    model: "chatgpt",
    transformMode: input.transformMode,
    score,
    problemTypes: [...new Set(input.ruleResult.problemTypes)],
    questions: buildQuestions(input),
    rewrite: input.retrievedContext.rewritePairs[0]?.rewrite,
    validation: {
      meaningPreservationScore: 90,
      userInputReflectionScore: input.retrievedContext.questionTemplates.length ? 82 : 72,
      unsupportedFactAdded: false,
      overclaimAdded: false,
    },
    confidence: clamp(72 + datasetBoost),
    notes: ["Mock fallback: OPENAI_API_KEY가 없거나 ChatGPT 응답 파싱에 실패했습니다."],
    retrievedContextIds: input.retrievedContext.similarAiSentences.map((item) => item.id).slice(0, 8),
  };
}

function fallbackRewrite(input: ModelRewriteInput): ModelJudgeResult {
  const answers = input.userAnswers.map((answer) => answer.answer).filter(Boolean).join(" ");
  const example = input.retrievedContext.rewritePairs[0]?.rewrite;
  const rewrite = input.transformMode === "LITERARY"
    ? `${answers ? `${answers}라는 장면을 중심에 두고 ` : ""}감정을 직접 설명하기보다 구체 장면과 감각으로 보여주도록 다시 쓴다. ${example ?? input.originalText}`
    : `${answers ? `${answers}라는 사용자 정보를 반영해 ` : ""}구체 대상, 근거, 실행 맥락이 드러나도록 다시 쓴다. ${example ?? input.originalText}`;
  const dictionaryHints = input.dictionaryReference?.replacementHints.slice(0, 4) ?? [];
  const dictionaryGuidedRewrite = dictionaryHints.length
    ? input.transformMode === "LITERARY"
      ? [
          `한국어 참조 힌트: ${dictionaryHints.join(", ")}`,
          "감정어를 직접 반복하지 않고 장면, 사물, 행동으로 옮겨 다시 씁니다.",
          rewrite,
        ].join("\n\n")
      : [
          `한국어 참조 힌트: ${dictionaryHints.join(", ")}`,
          "추상 표현을 실제 업무 장면과 검증 가능한 변화로 좁혀 다시 씁니다.",
          rewrite,
        ].join("\n\n")
    : rewrite;
  const reflectionScore = clamp(65 + input.userAnswers.length * 10);

  return {
    model: "chatgpt",
    transformMode: input.transformMode,
    score: clamp(76 + input.userAnswers.length * 4),
    problemTypes: [],
    questions: [],
    rewrite: dictionaryGuidedRewrite,
    validation: {
      meaningPreservationScore: 90,
      userInputReflectionScore: reflectionScore,
      unsupportedFactAdded: false,
      overclaimAdded: false,
    },
    confidence: clamp(78 + input.retrievedContext.rewritePairs.length),
    notes: ["Mock fallback rewrite: OPENAI_API_KEY가 없거나 ChatGPT 재작성 응답 파싱에 실패했습니다."],
    retrievedContextIds: input.retrievedContext.rewritePairs.map((item) => item.id).slice(0, 8),
  };
}

function buildLengthInstruction(input: ModelRewriteInput) {
  if (!input.targetLength) return "No fixed length target is set.";

  if (input.lengthMode === "minimum") {
    return `Length requirement: write at least ${input.targetLength} Korean characters including spaces. Do not finish too short.`;
  }

  if (input.lengthMode === "maximum") {
    return `Length requirement: write no more than ${input.targetLength} Korean characters including spaces.`;
  }

  const min = Math.max(1, Math.round(input.targetLength * 0.9));
  const max = Math.round(input.targetLength * 1.1);
  return `Length requirement: final rewrite must be ${min}-${max} Korean characters including spaces. This is a hard requirement. If transformMode is LITERARY and documentType is poetry, keep poem form but expand images, scene, sensory detail, and line flow until the length range is met.`;
}

function buildSourceAnchoringInstruction(input: ModelRewriteInput) {
  const genreRule = input.transformMode === "LITERARY"
    ? [
        "Genre anchoring:",
        "- poetry: preserve the original image/emotion, then expand it through line breaks, sensory images, silence, and final resonance.",
        "- essay: preserve the original experience, then develop it as scene -> thought shift -> careful conclusion.",
        "- prose: preserve the original scene, then deepen observation, sensory detail, rhythm, and blank space.",
        "- fiction/novel/short_story: preserve the original situation, then add character action, tension, concrete scene movement, and restrained dialogue only when supported.",
        "- memoir: preserve the original memory/emotion, then separate past sensation from present interpretation.",
      ].join("\n")
    : [
        "Office anchoring:",
        "- business_report: preserve the original claim and turn it into background, current issue, cause, action, expected effect, and verification condition.",
        "- proposal: preserve the original problem and turn it into recipient problem, proposal, execution method, expected effect, and condition.",
        "- email: preserve the original purpose and turn it into clear request, context, deadline, and next action.",
        "- business_plan: preserve the original business idea and map it to problem, customer, value proposition, revenue model, execution plan, risk, and assumptions.",
      ].join("\n");

  return [
    "SOURCE ANCHORING IS MANDATORY.",
    "The rewrite must be based on originalText, not on a generic sample.",
    "Before writing, internally extract source anchors from originalText: people/subject, place, objects, sensory details, actions, emotion, claim, condition, and causal relation.",
    "The final rewrite must visibly preserve the important anchors from originalText. If originalText is long, preserve the main sequence and the most specific images/claims.",
    "Do not discard the user's draft and replace it with a prewritten poem, essay, report, or dataset example.",
    "Dataset examples are style references only. They must not override the user's draft.",
    "If targetLength requires expansion, expand from source anchors and genre technique. Do not add unrelated events, people, places, numbers, organizations, or private memories.",
    genreRule,
  ].join("\n");
}

function buildModeSpecificRewriteRules(input: ModelRewriteInput) {
  if (input.transformMode === "OFFICE") {
    return [
      "STRICT MODE SEPARATION: transformMode is OFFICE.",
      "Do not apply literary, poetic, prose, fiction, memoir, emotion-delay, image-metaphor, silence, scene-rhythm, or lyrical line-break rules.",
      "Do not turn business writing into a poem, essay, prose passage, diary, memoir, monologue, or narrative scene.",
      "Create only business/document writing appropriate for the documentType.",
      "For OFFICE, replace abstract words with concrete work scenes, responsible actions, observable results, verification conditions, constraints, and next steps.",
      "For OFFICE mode, create a clear business document. Preserve facts, avoid exaggeration, and keep claims proportional to the evidence.",
      "If documentType is business_plan, do not output a single paragraph. Output the dedicated business plan structure. Mark missing facts with [추가 확인 필요] or [가정 필요].",
    ].join("\n");
  }

  return [
    "STRICT MODE SEPARATION: transformMode is LITERARY.",
    "Do not apply office report, business plan, RFP, manual, IR, or meeting-minutes structure unless the user explicitly asks for that inside literary writing.",
    "For LITERARY, replace direct emotion labels with objects, sensory details, gestures, silence, rhythm, and scene movement.",
    "If a detected word is a direct emotion such as 외로움, 그리움, or 불안, avoid repeating that exact emotion word unless the original meaning would become unclear. Prefer the replacement images instead.",
    "Do not replace one direct emotion noun with another direct emotion noun. If the original says 외로움, do not introduce 그리움, 슬픔, 불안, 고독, or similar emotion labels unless the user explicitly provided them.",
    "For LITERARY mode, create a complete literary passage. Put real newline characters inside the rewrite field. Preserve the original emotion and image, but show it through scene, rhythm, sensory detail, and quiet subtext.",
  ].join("\n");
}

function buildModeTechniqueReferences(input: ModelRewriteInput) {
  if (input.transformMode === "OFFICE") {
    return [
      buildGenreTechniquePrompt({
        transformMode: input.transformMode,
        documentType: input.documentType,
        originalText: input.originalText,
        targetLength: input.targetLength,
      }),
      buildBusinessPlanPrompt({
        transformMode: input.transformMode,
        documentType: input.documentType,
        targetLength: input.targetLength,
      }),
    ].filter(Boolean).join("\n\n");
  }

  return [
    buildPoetryTechniquePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.originalText,
      targetLength: input.targetLength,
    }),
    buildFictionTechniquePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.originalText,
      targetLength: input.targetLength,
    }),
    buildGenreTechniquePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.originalText,
      targetLength: input.targetLength,
    }),
    buildLiteraryMasterFeaturePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.originalText,
    }),
    buildCompletionPrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.originalText,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
      userAnswerText: input.userAnswers.map((answer) => answer.answer).join(" "),
    }),
  ].filter(Boolean).join("\n\n");
}

async function callOpenAiJson(system: string, payload: unknown) {
  const apiKey = openaiApiKey?.trim();
  if (!apiKey || apiKey.length <= 20) return null;

  const body = {
    model: OPENAI_MODEL,
    temperature: 0.2,
    response_format: { type: "json_object" as const },
    messages: [
      { role: "system" as const, content: system },
      { role: "user" as const, content: JSON.stringify(payload) },
    ],
  };

  if (openai) {
    try {
      const completion = await openai.chat.completions.create(body, { timeout: 15_000 });
      return completion.choices[0]?.message?.content ?? null;
    } catch {
      // Fall through to curl. Some local Windows environments block Node's HTTPS path while curl works.
    }
  }

  return callOpenAiJsonWithCurl(apiKey, body);
}

async function callOpenAiJsonWithCurl(apiKey: string, body: unknown) {
  try {
    const curlBin = process.platform === "win32" ? "curl.exe" : "curl";
    const { stdout } = await execFileAsync(curlBin, [
      "-sS",
      "https://api.openai.com/v1/chat/completions",
      "-H",
      `Authorization: Bearer ${apiKey}`,
      "-H",
      "Content-Type: application/json",
      "--data-binary",
      JSON.stringify(body),
    ], { timeout: 20_000, maxBuffer: 1024 * 1024 });
    const json = JSON.parse(stdout);
    return json?.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

export const chatgptAdapter: ModelAdapter = {
  async analyze(input: ModelAnalyzeInput): Promise<ModelJudgeResult> {
    const fallback = fallbackAnalyze(input);
    const content = await callOpenAiJson(
      [
        "You are ChatGPT inside Human-Origin Writing System.",
        "Role: first analyzer, question generator, and rewrite drafter.",
        "Return only JSON matching: { score:number, problemTypes:string[], questions:{inputType:string,questionText:string}[], rewrite?:string, validation:{meaningPreservationScore:number,userInputReflectionScore:number,unsupportedFactAdded:boolean,overclaimAdded:boolean}, confidence:number, notes:string[] }.",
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
    const { parsed, ok } = safeJsonParseWithStatus(content, fallback);
    if (!ok) return fallback;

    return {
      ...fallback,
      ...parsed,
      model: "chatgpt",
      transformMode: input.transformMode,
      score: clamp(parsed.score ?? fallback.score),
      confidence: clamp(parsed.confidence ?? fallback.confidence),
      notes: parsed.notes ?? ["OpenAI API response used."],
      retrievedContextIds: fallback.retrievedContextIds,
    };
  },

  async rewrite(input: ModelRewriteInput): Promise<ModelJudgeResult> {
    const fallback = fallbackRewrite(input);
    const businessPlanHub = input.transformMode === "OFFICE" && input.documentType === "business_plan"
      ? await buildBusinessPlanDatasetHub({
          text: input.originalText,
          userAnswers: input.userAnswers,
          targetLength: input.targetLength,
        })
      : undefined;
    const content = await callOpenAiJson(
      [
        "You are ChatGPT inside Human-Origin Writing System.",
        "Role: generate or repair a human-origin rewrite using user answers, dataset context, and Gemini reviewer feedback.",
        "Return only JSON matching: { score:number, problemTypes:string[], questions:{inputType:string,questionText:string}[], rewrite:string, validation:{meaningPreservationScore:number,userInputReflectionScore:number,unsupportedFactAdded:boolean,overclaimAdded:boolean}, confidence:number, notes:string[] }.",
        "Write the rewrite in natural, polished Korean.",
        buildSourceAnchoringInstruction(input),
        "Top-tier sentence quality rules:",
        "- Every sentence must earn its place. Remove filler, generic praise, empty intensifiers, and decorative wording.",
        "- Prefer one precise image, action, condition, or judgment over three vague modifiers.",
        "- Vary sentence rhythm deliberately. Avoid same-length clauses and repeated endings.",
        "- Keep transitions quiet and natural. Avoid overusing therefore, through this, important, various, deeply, significantly.",
        "- For Korean, check particles, subject-object agreement, line breaks, and ending tone before finalizing.",
        "- The final rewrite should feel edited by a skilled Korean editor, not merely paraphrased.",
        "- If a sentence sounds smooth but adds unsupported content, rewrite it again with the source meaning preserved.",
        "Source hierarchy: originalText and userAnswers are facts. retrievedContext is style guidance only. Gemini collaborationFeedback is mandatory repair guidance when present.",
        "Dataset usage is mandatory: use retrievedContext.rewritePairs as positive style examples, retrievedContext.questionTemplates to infer missing user context, retrievedContext.failureCases as patterns to avoid, and retrievedContext.validationExamples as quality thresholds.",
        "Korean dictionary reference is mandatory when provided. Use it to improve Korean expression accuracy, reduce vague abstract terms, and preserve meaning. It is not for detector evasion.",
        input.dictionaryReference?.promptContext ?? "No Korean dictionary reference was provided.",
        "If dictionaryReference.detectedWords is not empty, the final rewrite must visibly resolve those expressions using dictionaryReference.replacementHints or equivalent concrete Korean expressions.",
        "Do not merely mention the hints in analysis. Apply them inside the generated rewrite sentence itself.",
        buildModeSpecificRewriteRules(input),
        "After drafting, self-check the rewrite: every detected dictionary expression should be either replaced, narrowed, or made concrete in the generated text.",
        "Do not copy dataset examples verbatim. Transfer their structure: specificity, scene density, evidence handling, tone, and failure avoidance.",
        "Preserve the original meaning and user-provided scene/emotion. Do not invent private memories, named people, places, dates, numbers, organizations, or biographical facts unless they are explicitly provided.",
        "If collaborationFeedback says unsupportedFactAdded or overclaimAdded, remove the unsupported detail and repair with only the original/user-provided information.",
        buildModeTechniqueReferences(input),
        businessPlanHub?.promptContext ?? "",
        buildLengthInstruction(input),
        "Do not add unsupported numbers, dates, organizations, or named entities.",
        "If a hard length range is given, satisfy it without duplicating whole paragraphs.",
        "Korean text must remain valid UTF-8 Korean.",
      ].join("\n"),
      {
        transformMode: input.transformMode,
        documentType: input.documentType,
        targetTone: input.targetTone,
        originalText: input.originalText,
        userAnswers: input.userAnswers,
        targetLength: input.targetLength,
        lengthMode: input.lengthMode,
        lengthInstruction: buildLengthInstruction(input),
        collaborationFeedback: input.collaborationFeedback ?? [],
        dictionaryReference: input.dictionaryReference ? {
          detectedWords: input.dictionaryReference.detectedWords,
          replacementHints: input.dictionaryReference.replacementHints,
          riskSummary: input.dictionaryReference.riskSummary,
          promptContext: input.dictionaryReference.promptContext,
        } : null,
        poetryTechniqueReference: buildPoetryTechniquePrompt({
          transformMode: input.transformMode,
          documentType: input.documentType,
          originalText: input.originalText,
          targetLength: input.targetLength,
        }),
        fictionTechniqueReference: buildFictionTechniquePrompt({
          transformMode: input.transformMode,
          documentType: input.documentType,
          originalText: input.originalText,
          targetLength: input.targetLength,
        }),
        genreTechniqueReference: buildGenreTechniquePrompt({
          transformMode: input.transformMode,
          documentType: input.documentType,
          originalText: input.originalText,
          targetLength: input.targetLength,
        }),
        literaryMasterFeatureReference: buildLiteraryMasterFeaturePrompt({
          transformMode: input.transformMode,
          documentType: input.documentType,
          originalText: input.originalText,
        }),
        completionGateReference: buildCompletionPrompt({
          transformMode: input.transformMode,
          documentType: input.documentType,
          originalText: input.originalText,
          targetLength: input.targetLength,
          lengthMode: input.lengthMode,
          userAnswerText: input.userAnswers.map((answer) => answer.answer).join(" "),
        }),
        businessPlanReference: buildBusinessPlanPrompt({
          transformMode: input.transformMode,
          documentType: input.documentType,
          targetLength: input.targetLength,
        }),
        businessPlanDatasetHub: businessPlanHub ?? null,
        retrievedContext: {
          similarAiSentences: input.retrievedContext.similarAiSentences.slice(0, 6),
          rewritePairs: input.retrievedContext.rewritePairs.slice(0, 6),
          questionTemplates: input.retrievedContext.questionTemplates.slice(0, 8),
          failureCases: input.retrievedContext.failureCases.slice(0, 8),
          validationExamples: input.retrievedContext.validationExamples.slice(0, 6),
        },
      },
    );
    if (!content) return fallback;
    const { parsed, ok } = safeJsonParseWithStatus(content, fallback);
    if (!ok) return fallback;

    return {
      ...fallback,
      ...parsed,
      model: "chatgpt",
      transformMode: input.transformMode,
      score: clamp(parsed.score ?? fallback.score),
      confidence: clamp(parsed.confidence ?? fallback.confidence),
      notes: parsed.notes ?? ["OpenAI API response used."],
      retrievedContextIds: fallback.retrievedContextIds,
    };
  },
};
