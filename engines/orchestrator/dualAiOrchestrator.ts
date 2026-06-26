import type {
  AnalyzeOrchestratorInput,
  ConsensusAction,
  ModelJudgeResult,
  RewriteValidateInput,
  RewriteValidateResult,
} from "@/engines/adapters/modelAdapter.types";
import { chatgptAdapter } from "@/engines/adapters/chatgptAdapter";
import { geminiAdapter } from "@/engines/adapters/geminiAdapter";
import { retrieveDatasetContext } from "@/engines/dataset/datasetRetriever";
import { analyzeTextReferences } from "@/engines/dictionary/sentenceReferencePipeline";
import { refineFictionOutput, shouldUseFictionTechniques } from "@/engines/fiction/fictionTechniqueReference";
import { refineGenreOutput } from "@/engines/genre/genreOutputRefiner";
import { shouldUseGenericGenreTechniques } from "@/engines/genre/genreTechniqueReference";
import { summarizeGenreTechniquePrompt } from "@/engines/genre/genreTechniquePromptBuilder";
import { shouldUseCompletionEngine } from "@/engines/literary/completion/genreFormatRouter";
import { saveGenreCompletionResult } from "@/engines/literary/completion/genreCompletionRepository";
import { refineToCompletion } from "@/engines/literary/completion/secondPassRefiner";
import { refineLiteraryMasterOutput, summarizeLiteraryMasterFeatures, shouldUseLiteraryMasterFeatures } from "@/engines/literary/literaryMasterFeatureReference";
import { formatBusinessPlanDocument, isBusinessPlanDocument, scoreBusinessPlan } from "@/engines/office/businessPlanBuilder";
import { resolveDatasetVersion } from "@/engines/dataset/datasetVersionManager";
import { logOrchestrationRun } from "@/engines/feedback/feedbackLogger";
import { applyLengthControl } from "@/engines/rewrite/lengthController";
import { refineTopTierSentenceQuality } from "@/engines/rewrite/sentenceQualityRefiner";
import { applyQualityGate } from "@/engines/score/qualityGate";
import { refinePoetryOutput, shouldUsePoetryTechniques } from "@/engines/poetry/poetryTechniqueReference";
import { buildConsensus } from "./consensusJudge";
import { runRuleJudge, shouldCallChatGPT, shouldCallGemini } from "./ruleJudge";

function skippedResult(model: "chatgpt" | "gemini", ruleResult: ModelJudgeResult): ModelJudgeResult {
  return {
    model,
    transformMode: ruleResult.transformMode,
    score: ruleResult.score,
    problemTypes: [],
    questions: [],
    confidence: 0,
    notes: [`${model} skipped by cost policy.`],
  };
}

function validationStatus(result?: ModelJudgeResult): "PASS" | "REVIEW" | "FAIL" {
  if (!result?.validation) return "REVIEW";
  if (result.validation.meaningPreservationScore < 85 || result.validation.unsupportedFactAdded || result.validation.overclaimAdded) {
    return "FAIL";
  }
  if (result.validation.userInputReflectionScore < 70) return "REVIEW";
  return "PASS";
}

function usedFallback(result?: ModelJudgeResult) {
  return Boolean(result?.notes?.some((note) => /mock fallback/i.test(note)));
}

function validationValue(result?: ModelJudgeResult) {
  const validation = result?.validation;
  if (!validation) return 0;
  const riskPenalty = (validation.unsupportedFactAdded ? 25 : 0) + (validation.overclaimAdded ? 20 : 0);
  return validation.meaningPreservationScore * 0.45
    + validation.userInputReflectionScore * 0.35
    + (result?.score ?? 0) * 0.2
    - riskPenalty;
}

function keepIfLengthSafe(text: string, candidate: string, targetLength?: number) {
  if (!targetLength) return candidate;
  return candidate.length >= Math.round(targetLength * 0.9) ? candidate : text;
}

function buildGeminiFeedback(result?: ModelJudgeResult) {
  if (!result) return [];
  return [
    `Gemini validation score: ${result.score}`,
    `Meaning preservation: ${result.validation?.meaningPreservationScore ?? "unknown"}`,
    `User input reflection: ${result.validation?.userInputReflectionScore ?? "unknown"}`,
    `Unsupported fact added: ${result.validation?.unsupportedFactAdded ? "true" : "false"}`,
    `Overclaim added: ${result.validation?.overclaimAdded ? "true" : "false"}`,
    result.problemTypes.length ? `Problem types: ${result.problemTypes.join(", ")}` : "",
    result.questions.length
      ? `Missing or weak user inputs: ${result.questions.map((question) => question.inputType).join(", ")}`
      : "",
    ...(result.notes ?? []).map((note) => `Reviewer note: ${note}`),
  ].filter(Boolean);
}

function summarizeDatasetContext(context: Awaited<ReturnType<typeof retrieveDatasetContext>>) {
  return {
    similarAiSentenceCount: context.similarAiSentences.length,
    rewritePairCount: context.rewritePairs.length,
    questionTemplateCount: context.questionTemplates.length,
    failureCaseCount: context.failureCases.length,
    validationExampleCount: context.validationExamples.length,
    sampleContextIds: [
      ...context.similarAiSentences.map((item) => item.id),
      ...context.rewritePairs.map((item) => item.id),
      ...context.failureCases.map((item) => item.id),
    ].slice(0, 10),
  };
}

export async function analyzeWithDualAi(input: AnalyzeOrchestratorInput) {
  const datasetVersion = resolveDatasetVersion(input.datasetVersion);
  const request = { ...input, datasetVersion, mode: input.mode ?? "cost_optimized" };
  const ruleResult = runRuleJudge(request);
  const retrievedContext = await retrieveDatasetContext({
    text: input.text,
    transformMode: request.transformMode,
    documentType: request.documentType,
    datasetVersion,
  });
  const chatgptResult = shouldCallChatGPT(ruleResult.score, request.mode)
    ? await chatgptAdapter.analyze({ ...request, ruleResult, retrievedContext })
    : skippedResult("chatgpt", ruleResult);
  const geminiResult = shouldCallGemini(ruleResult.score, request.mode)
    ? await geminiAdapter.analyze({ ...request, ruleResult, retrievedContext })
    : skippedResult("gemini", ruleResult);
  const consensus = buildConsensus({
    transformMode: request.transformMode,
    ruleResult,
    chatgptResult: chatgptResult.confidence ? chatgptResult : undefined,
    geminiResult: geminiResult.confidence ? geminiResult : undefined,
  });

  const run = await logOrchestrationRun({
    request,
    inputText: request.text,
    ruleResult,
    retrievedContext,
    chatgptResult,
    geminiResult,
    consensusResult: consensus,
    finalAction: consensus.action,
  });

  return {
    runId: run.id,
    ruleResult,
    retrievedContext,
    chatgptResult,
    geminiResult,
    consensus,
  };
}

export async function rewriteValidateWithDualAi(input: RewriteValidateInput): Promise<RewriteValidateResult & { runId: string }> {
  const datasetVersion = resolveDatasetVersion(input.datasetVersion);
  const request = { ...input, datasetVersion, mode: input.mode ?? "cost_optimized" };
  const dictionaryReference = await analyzeTextReferences(input.originalText, input.transformMode);
  const retrievedContext = await retrieveDatasetContext({
    text: input.originalText,
    transformMode: request.transformMode,
    documentType: request.documentType,
    datasetVersion,
  });
  const firstChatgptResult = await chatgptAdapter.rewrite({ ...request, retrievedContext, dictionaryReference });
  const firstChatgptRewrite = applyLengthControl({
    text: firstChatgptResult.rewrite ?? input.originalText,
    originalText: input.originalText,
    transformMode: input.transformMode,
    documentType: input.documentType,
    targetLength: input.targetLength,
    lengthMode: input.lengthMode,
  });
  const firstGeminiResult = geminiAdapter.validate
    ? await geminiAdapter.validate({ ...request, retrievedContext, rewrite: firstChatgptRewrite })
    : undefined;

  let selectedPass: "FIRST" | "REPAIR" = "FIRST";
  let repairAttempted = false;
  let chatgptResult = firstChatgptResult;
  let chatgptRewrite = shouldUsePoetryTechniques(input.transformMode, input.documentType)
    ? refinePoetryOutput(firstChatgptRewrite)
    : shouldUseFictionTechniques(input.transformMode, input.documentType)
      ? refineFictionOutput(firstChatgptRewrite)
      : shouldUseGenericGenreTechniques(input.transformMode, input.documentType)
        ? refineGenreOutput({
            text: firstChatgptRewrite,
            transformMode: input.transformMode,
            documentType: input.documentType,
          })
        : firstChatgptRewrite;
  let geminiResult = firstGeminiResult;

  if (validationStatus(firstGeminiResult) !== "PASS") {
    repairAttempted = true;
    const repairChatgptResult = await chatgptAdapter.rewrite({
      ...request,
      retrievedContext,
      dictionaryReference,
      collaborationFeedback: buildGeminiFeedback(firstGeminiResult),
    });
    const repairRewrite = applyLengthControl({
      text: repairChatgptResult.rewrite ?? firstChatgptRewrite,
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
    const repairGeminiResult = geminiAdapter.validate
      ? await geminiAdapter.validate({ ...request, retrievedContext, rewrite: repairRewrite })
      : undefined;

    if (validationValue(repairGeminiResult) >= validationValue(firstGeminiResult)) {
      selectedPass = "REPAIR";
      chatgptResult = repairChatgptResult;
      chatgptRewrite = shouldUsePoetryTechniques(input.transformMode, input.documentType)
        ? refinePoetryOutput(repairRewrite)
        : shouldUseFictionTechniques(input.transformMode, input.documentType)
          ? refineFictionOutput(repairRewrite)
          : shouldUseGenericGenreTechniques(input.transformMode, input.documentType)
            ? refineGenreOutput({
                text: repairRewrite,
                transformMode: input.transformMode,
                documentType: input.documentType,
              })
            : repairRewrite;
      geminiResult = repairGeminiResult;
    }
  }

  chatgptRewrite = applyLengthControl({
    text: chatgptRewrite,
    originalText: input.originalText,
    transformMode: input.transformMode,
    documentType: input.documentType,
    targetLength: input.targetLength,
    lengthMode: input.lengthMode,
  });
  if (shouldUsePoetryTechniques(input.transformMode, input.documentType)) {
    chatgptRewrite = applyLengthControl({
      text: refinePoetryOutput(chatgptRewrite),
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  if (shouldUseFictionTechniques(input.transformMode, input.documentType)) {
    chatgptRewrite = applyLengthControl({
      text: refineFictionOutput(chatgptRewrite),
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  if (shouldUseGenericGenreTechniques(input.transformMode, input.documentType)) {
    chatgptRewrite = applyLengthControl({
      text: refineGenreOutput({
        text: chatgptRewrite,
        transformMode: input.transformMode,
        documentType: input.documentType,
      }),
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  if (shouldUseLiteraryMasterFeatures(input.transformMode)) {
    chatgptRewrite = applyLengthControl({
      text: refineLiteraryMasterOutput(chatgptRewrite, input.transformMode),
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  const userAnswerText = input.userAnswers.map((answer) => answer.answer).filter(Boolean).join(" ");
  const completionRefinement = shouldUseCompletionEngine(input.transformMode, input.documentType)
    ? refineToCompletion({
        transformMode: input.transformMode,
        documentType: input.documentType,
        text: chatgptRewrite,
        originalText: input.originalText,
        userAnswerText,
        targetLength: input.targetLength,
        lengthMode: input.lengthMode,
        preservationScore: geminiResult?.validation?.meaningPreservationScore,
      })
    : undefined;
  if (completionRefinement?.changed) {
    chatgptRewrite = applyLengthControl({
      text: completionRefinement.refinedText,
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  chatgptRewrite = applyLengthControl({
    text: refineTopTierSentenceQuality({
      text: chatgptRewrite,
      transformMode: input.transformMode,
      documentType: input.documentType,
    }),
    originalText: input.originalText,
    transformMode: input.transformMode,
    documentType: input.documentType,
    targetLength: input.targetLength,
    lengthMode: input.lengthMode,
  });
  chatgptRewrite = keepIfLengthSafe(
    chatgptRewrite,
    refineTopTierSentenceQuality({
      text: chatgptRewrite,
      transformMode: input.transformMode,
      documentType: input.documentType,
    }),
    input.targetLength,
  );
  const usesBusinessPlan = isBusinessPlanDocument(input.transformMode, input.documentType);
  if (usesBusinessPlan) {
    chatgptRewrite = applyLengthControl({
      text: formatBusinessPlanDocument({
        text: chatgptRewrite,
        originalText: input.originalText,
        userAnswers: input.userAnswers,
        targetLength: input.targetLength,
      }),
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
    chatgptRewrite = formatBusinessPlanDocument({
      text: chatgptRewrite,
      originalText: input.originalText,
      userAnswers: input.userAnswers,
      targetLength: input.targetLength,
    });
  }
  const completionSummary = completionRefinement
    ? {
        genreKey: completionRefinement.completion.plan.genreKey,
        formatName: completionRefinement.completion.plan.profile.formatName,
        totalScore: completionRefinement.completion.score.totalScore,
        gateStatus: completionRefinement.completion.score.gateStatus,
        isComplete: completionRefinement.completion.score.isComplete,
        changed: completionRefinement.changed,
        missingRequirements: completionRefinement.completion.score.missingRequirements,
        reasons: completionRefinement.completion.score.reasons,
        scores: {
          structureScore: completionRefinement.completion.score.structureScore,
          sentenceQualityScore: completionRefinement.completion.score.sentenceQualityScore,
          techniqueScore: completionRefinement.completion.score.techniqueScore,
          aiPatternResidualScore: completionRefinement.completion.score.aiPatternResidualScore,
          userReflectionScore: completionRefinement.completion.score.userReflectionScore,
          preservationScore: completionRefinement.completion.score.preservationScore,
          clicheRiskScore: completionRefinement.completion.score.clicheRiskScore,
        },
      }
    : undefined;
  const genreTechniqueSummary = summarizeGenreTechniquePrompt({
    transformMode: input.transformMode,
    documentType: input.documentType,
  });
  const businessPlanSummary = usesBusinessPlan ? scoreBusinessPlan(chatgptRewrite, input.targetLength) : undefined;
  const literaryMasterFeatureSummary = summarizeLiteraryMasterFeatures(input.transformMode);
  const geminiValidation = {
    meaningPreservationScore: geminiResult?.validation?.meaningPreservationScore ?? 80,
    userInputReflectionScore: geminiResult?.validation?.userInputReflectionScore ?? 70,
    unsupportedFactAdded: geminiResult?.validation?.unsupportedFactAdded ?? false,
    overclaimAdded: geminiResult?.validation?.overclaimAdded ?? false,
    missingUserInputs: geminiResult?.questions.map((question) => question.inputType) ?? [],
    validationStatus: validationStatus(geminiResult),
  };
  const rawFinalScore = Math.round(
    (chatgptResult.score * 0.4)
    + ((geminiResult?.score ?? chatgptResult.score) * 0.35)
    + (geminiValidation.userInputReflectionScore * 0.25),
  );
  const measuredAiPatternScore = completionSummary?.scores.aiPatternResidualScore ?? Math.max(0, 100 - rawFinalScore);
  const qualityGate = applyQualityGate({
    transformMode: input.transformMode,
    text: chatgptRewrite,
    targetLength: input.targetLength,
    meaningPreservationScore: geminiValidation.meaningPreservationScore,
    userInputReflectionScore: geminiValidation.userInputReflectionScore,
    aiDetectingScore: measuredAiPatternScore,
    humanOriginScore: geminiValidation.userInputReflectionScore,
    genreCompletionScore: businessPlanSummary?.businessPlanScore ?? completionSummary?.totalScore,
    unsupportedFactAdded: geminiValidation.unsupportedFactAdded,
    overclaimAdded: geminiValidation.overclaimAdded,
    hasUserInput: input.userAnswers.length > 0,
    userInputReflected: !input.userAnswers.length || geminiValidation.userInputReflectionScore >= 75,
  });
  const finalScore = qualityGate.rewriteQualityScore;
  const action: ConsensusAction = businessPlanSummary?.criticalRisk
    ? "HUMAN_REVIEW"
    : usesBusinessPlan && businessPlanSummary && businessPlanSummary.businessPlanScore < 80
      ? "ASK_USER"
      : geminiValidation.validationStatus === "FAIL"
        ? "REWRITE"
        : geminiValidation.validationStatus === "REVIEW"
          ? "ASK_USER"
          : finalScore >= 86
            ? "ASK_USER"
            : "PASS";
  const consensus = {
    finalRewrite: chatgptRewrite,
    finalScore,
    confidence: Math.round(((chatgptResult.confidence ?? 70) + (geminiResult?.confidence ?? 70)) / 2),
    validationStatus: geminiValidation.validationStatus,
    action,
  };

  const run = await logOrchestrationRun({
    request,
    inputText: input.originalText,
    userAnswers: input.userAnswers,
    retrievedContext,
    chatgptResult,
    geminiResult,
    consensusResult: consensus,
    finalRewrite: chatgptRewrite,
    finalAction: action,
  });

  if (completionRefinement) {
    await saveGenreCompletionResult({
      runId: run.id,
      genreKey: completionRefinement.completion.plan.genreKey,
      transformMode: input.transformMode,
      sourceText: input.originalText,
      finalText: chatgptRewrite,
      plan: completionRefinement.completion.plan,
      score: completionRefinement.completion.score,
    });
  }

  return {
    runId: run.id,
    chatgptRewrite,
    geminiValidation,
    consensus,
    datasetContextSummary: summarizeDatasetContext(retrievedContext),
    dictionaryReferenceSummary: {
      detectedWords: dictionaryReference.detectedWords,
      replacementHintCount: dictionaryReference.replacementHints.length,
      averageRiskScore: dictionaryReference.riskSummary.averageRiskScore,
      topRisks: dictionaryReference.riskSummary.topRisks,
    },
    genreTechniqueSummary,
    literaryMasterFeatureSummary,
    completionSummary,
    businessPlanSummary,
    qualityGate,
    modelDiagnostics: {
      repairAttempted,
      selectedPass,
      chatgpt: {
        called: true,
        score: chatgptResult.score,
        confidence: chatgptResult.confidence,
        usedFallback: usedFallback(chatgptResult),
        notes: chatgptResult.notes ?? [],
      },
      gemini: {
        called: Boolean(geminiResult),
        score: geminiResult?.score ?? 0,
        confidence: geminiResult?.confidence ?? 0,
        usedFallback: usedFallback(geminiResult),
        notes: geminiResult?.notes ?? [],
      },
    },
  };
}

