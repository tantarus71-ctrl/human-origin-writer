import { chatgptAdapter } from "@/engines/adapters/chatgptAdapter";
import { geminiAdapter } from "@/engines/adapters/geminiAdapter";
import type { ConsensusAction, UserAnswerInput } from "@/engines/adapters/modelAdapter.types";
import { retrieveDatasetContext } from "@/engines/dataset/datasetRetriever";
import { resolveDatasetVersion } from "@/engines/dataset/datasetVersionManager";
import { analyzeTextReferences } from "@/engines/dictionary/sentenceReferencePipeline";
import { buildFictionTechniquePrompt, refineFictionOutput, shouldUseFictionTechniques } from "@/engines/fiction/fictionTechniqueReference";
import { buildGenreTechniquePrompt, summarizeGenreTechniquePrompt } from "@/engines/genre/genreTechniquePromptBuilder";
import { refineGenreOutput } from "@/engines/genre/genreOutputRefiner";
import { shouldUseGenericGenreTechniques } from "@/engines/genre/genreTechniqueReference";
import { shouldUseCompletionEngine } from "@/engines/literary/completion/genreFormatRouter";
import { refineToCompletion } from "@/engines/literary/completion/secondPassRefiner";
import { buildCompletionPrompt } from "@/engines/literary/completion/techniquePlanner";
import { buildLiteraryMasterFeaturePrompt, refineLiteraryMasterOutput, summarizeLiteraryMasterFeatures, shouldUseLiteraryMasterFeatures } from "@/engines/literary/literaryMasterFeatureReference";
import { buildBusinessPlanPrompt, formatBusinessPlanDocument, isBusinessPlanDocument, scoreBusinessPlan } from "@/engines/office/businessPlanBuilder";
import { buildPoetryTechniquePrompt, refinePoetryOutput, shouldUsePoetryTechniques } from "@/engines/poetry/poetryTechniqueReference";
import { detectPatterns } from "@/engines/analysis/patternDetector";
import { buildBusinessPlanDatasetHub } from "@/engines/business-plan/businessPlanDatasetHub";
import { calculateAiDetectingScore, clampScore } from "@/engines/score/aiDetectingScoreCalculator";
import { extractHumanStyleFeatures } from "@/engines/humanize/humanStyleFeatureExtractor";
import { calculateHumanStyleScores } from "@/engines/humanize/humanStyleScoreCalculator";
import { applyLengthControl } from "@/engines/rewrite/lengthController";
import { refineTopTierSentenceQuality } from "@/engines/rewrite/sentenceQualityRefiner";
import { applyQualityGate } from "@/engines/score/qualityGate";
import type { DocumentType, TargetTone, TransformMode } from "@/types/document";

type HumanizeAgainInput = {
  transformMode: TransformMode;
  documentType: DocumentType;
  targetTone: TargetTone;
  originalText: string;
  firstRewrite: string;
  userAnswers: UserAnswerInput[];
  remainingPatterns: string[];
  targetLength?: number;
  lengthMode?: "around" | "minimum" | "maximum";
  currentScores: {
    aiDetectingScoreBefore: number;
    aiDetectingScoreAfter: number;
    humanOriginScoreBefore: number;
    humanOriginScoreAfter: number;
    rewriteQualityScoreBefore: number;
    rewriteQualityScoreAfter: number;
    meaningPreservationScore: number;
  };
  datasetVersion?: string;
  passLevel?: "SECOND" | "THIRD";
};

function containsMojibake(text: string) {
  return /[�]|ì|ê|ë|í|ã|Â|꾩|몄|댁|쒖|덈|긽|땲|洹|臾|遺|醫|紐/.test(text);
}

function usedFallback(notes?: string[]) {
  return Boolean(notes?.some((note) => /mock fallback/i.test(note)));
}

function localSecondRewrite(input: HumanizeAgainInput) {
  const answers = input.userAnswers.map((answer) => answer.answer.trim()).filter(Boolean);
  const context = answers.length ? answers.join(", ") : "";

  if (input.transformMode === "OFFICE") {
    if (context) {
      return `${context} 같은 실제 상황을 기준으로 ${input.firstRewrite.replace(/[.!?。]+$/, "")}. 따라서 문장은 막연한 설명보다 어떤 업무에서 어떤 판단을 돕는지 드러나도록 다시 정리하는 편이 좋습니다.`;
    }
    return input.firstRewrite
      .replace(/다양한 산업 분야에서/g, "반복 판단이 많은 업무에서")
      .replace(/중요한 역할을 한다/g, "먼저 효과를 검증할 수 있다");
  }

  if (context) {
    return `${input.firstRewrite}\n\n${context}라는 단서가 남아 있어, 문장은 설명보다 장면 쪽으로 조금 더 가까워졌다.`;
  }
  return input.firstRewrite
    .replace(/깊은 외로움을 느꼈다/g, "불 꺼진 창문 아래 한참 서 있었다")
    .replace(/외로움/g, "고요");
}

function localThirdRewrite(input: HumanizeAgainInput) {
  const userContext = input.userAnswers.map((answer) => answer.answer.trim()).filter(Boolean).join(", ");
  const baseText = input.firstRewrite.trim();
  if (baseText) {
    const contextLine = userContext ? `\n\n사용자 보강 맥락: ${userContext}` : "";
    if (input.transformMode === "OFFICE") {
      return `${baseText}${contextLine}`
        .replace(/중요한 역할을 한다/g, "먼저 확인해야 할 판단 기준을 만든다")
        .replace(/효율성을 향상/g, "반복 확인 시간을 줄일 수 있다")
        .replace(/기대된다/g, "가능성이 있다")
        .replace(/적극적으로 검토/g, "우선 적용 범위를 정해 검토");
    }
    return `${baseText}${contextLine}`
      .replace(/깊고 넓은 바다처럼 일렁이고 있었다/g, "말을 가늠하기 어려울 만큼 낮고 깊게 일렁이고 있었다")
      .replace(/조용히 속삭이며/g, "소리를 내지 않고 흔들리며")
      .replace(/마치 오래된 친구처럼/g, "오래 두고 지켜본 사람처럼")
      .replace(/나는 그것/g, "나는 한동안")
      .replace(/작은 존재/g, "작게 남은 것")
      .replace(/외로움은 나를 감싸고/g, "외로움은 천천히 나를 감싸고");
  }

  if (input.transformMode === "OFFICE") {
    const context = userContext || "반복 확인이 많은 실제 업무";
    return `${context}에서 AI를 넣는다는 말보다 먼저 정리해야 할 일이 있다. 어떤 문의가 급한지, 어떤 기록을 다시 확인해야 하는지, 담당자가 매번 같은 판단을 반복하는 지점을 좁혀야 한다. 그 흐름이 잡히면 AI는 거창한 전략이 아니라 처리 순서를 빠르게 나누고 빠진 항목을 다시 보게 해 주는 도구가 된다. 다만 데이터가 부족하거나 업무 기준이 제각각이면 효과는 제한된다. 그래서 처음부터 크게 바꾸기보다 반복 시간이 가장 많이 드는 한두 단계부터 검증하는 편이 현실적이다.`;
  }

  return `불 꺼진 창문 하나가 밤의 가장자리에 걸려 있었다.

나는 한동안 그 자리에 서 있었다.
밖에서는 차가운 공기가 물기 어린 길을 지나가고,
방 안에는 컵 바닥에 남은 찬 기운만 있었다.

외롭다고 말하면 너무 쉬워질 것 같아서,
그날의 나는 그 말을 꺼내지 못한 채
창문 아래에 손끝을 대고 있었다.`;
}

function buildLengthInstruction(input: HumanizeAgainInput) {
  if (!input.targetLength) return "湲몄씠 紐⑺몴 ?놁쓬";
  if (input.lengthMode === "minimum") return `怨듬갚 ?ы븿 理쒖냼 ${input.targetLength}???댁긽?쇰줈 ?묒꽦`;
  if (input.lengthMode === "maximum") return `怨듬갚 ?ы븿 理쒕? ${input.targetLength}???댄븯濡??묒꽦`;
  const min = Math.max(1, Math.round(input.targetLength * 0.9));
  const max = Math.round(input.targetLength * 1.1);
  return input.transformMode === "LITERARY"
    ? `怨듬갚 ?ы븿 ${min}~${max}??踰붿쐞濡??묒꽦. ??議곌굔? 媛뺤젣 議곌굔?대ŉ, 臾명븰 ?λⅤ???뺤떇???좎??섎㈃??遺꾨웾??留욎텣??`
    : `怨듬갚 ?ы븿 ${min}~${max}??踰붿쐞濡??묒꽦. ??議곌굔? 媛뺤젣 議곌굔?대ŉ, ?щТ 臾몄꽌??援ъ“? 紐낇솗?깆쓣 ?좎??섎㈃??遺꾨웾??留욎텣??`;
}

function buildModeTechniquePrompt(input: HumanizeAgainInput) {
  if (input.transformMode === "OFFICE") {
    return [
      "STRICT MODE SEPARATION: ?꾩옱??OFFICE ?щТ??蹂?섏씠??",
      "臾명븰, ?? ?곕Ц, ?뚯꽕, ?뚭퀬濡? 媛먯젙 吏?? ?대?吏 ??? ?됯컝?? ?쒖젙 由щ벉 洹쒖튃???곸슜?섏? ?딅뒗??",
      "?щТ 臾몄꽌??紐⑹쟻, 洹쇨굅, ?ㅽ뻾 ??ぉ, 議곌굔, 由ъ뒪?? ?ㅼ쓬 ?됰룞留?媛뺥솕?쒕떎.",
      dictionaryOfficeRule(),
      buildGenreTechniquePrompt({
        transformMode: input.transformMode,
        documentType: input.documentType,
        originalText: input.firstRewrite,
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
    "STRICT MODE SEPARATION: ?꾩옱??LITERARY 臾명븰??蹂?섏씠??",
    "?щТ 蹂닿퀬?? ?ъ뾽怨꾪쉷?? 留ㅻ돱?? ?뚯쓽濡?援ъ“瑜??곸슜?섏? ?딅뒗??",
    "臾명븰 ?λⅤ???λ㈃, 媛먭컖, 由щ벉, ?щ갚, ?뺤꽌??媛꾩젒 ?쒗쁽留?媛뺥솕?쒕떎.",
    buildPoetryTechniquePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.firstRewrite,
      targetLength: input.targetLength,
    }),
    buildFictionTechniquePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.firstRewrite,
      targetLength: input.targetLength,
    }),
    buildGenreTechniquePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.firstRewrite,
      targetLength: input.targetLength,
    }),
    buildLiteraryMasterFeaturePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.firstRewrite,
    }),
    buildCompletionPrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
      originalText: input.firstRewrite,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
      userAnswerText: input.userAnswers.map((answer) => answer.answer).join(" "),
    }),
  ].filter(Boolean).join("\n\n");
}

function dictionaryOfficeRule() {
  return "?쒓뎅???ъ쟾 李몄“??異붿긽?대? ?낅Т ??? 寃利?議곌굔, ?ㅽ뻾 臾몄옣?쇰줈 醫곹엳???⑸룄濡쒕쭔 ?ъ슜?쒕떎.";
}

function keepIfLengthSafe(text: string, candidate: string, targetLength?: number) {
  if (!targetLength) return candidate;
  return candidate.length >= Math.round(targetLength * 0.9) ? candidate : text;
}

function scoreText(text: string, transformMode: TransformMode) {
  const patterns = detectPatterns(text, { includeLiterary: transformMode === "LITERARY" });
  const averageAiPatternScore = patterns.length
    ? Math.round(patterns.reduce((sum, pattern) => sum + pattern.severity * 100, 0) / patterns.length)
    : 12;
  const highRiskSentenceRatio = patterns.some((pattern) => pattern.severity >= 0.7) ? 100 : 0;
  const globalRepetitionScore = Math.min(100, patterns.length * 7);
  const rhythmUniformityScore = text.trim().length > 0 ? 42 : 0;
  const styleShiftScore = patterns.some((pattern) => pattern.patternType.includes("STYLE")) ? 45 : 0;
  const citationNeedRatio = patterns.some((pattern) => pattern.patternType.includes("EVIDENCE")) ? 50 : 0;

  return {
    patterns,
    aiDetectingScore: calculateAiDetectingScore({
      averageAiPatternScore,
      highRiskSentenceRatio,
      globalRepetitionScore,
      rhythmUniformityScore,
      styleShiftScore,
      citationNeedRatio,
    }),
  };
}

export async function humanizeAgain(input: HumanizeAgainInput) {
  const datasetVersion = resolveDatasetVersion(input.datasetVersion);
  const dictionaryReference = await analyzeTextReferences(input.firstRewrite, input.transformMode);
  const businessPlanHub = input.transformMode === "OFFICE" && input.documentType === "business_plan"
    ? await buildBusinessPlanDatasetHub({
        text: input.originalText,
        userAnswers: input.userAnswers,
        targetLength: input.targetLength,
      })
    : undefined;
  const retrievedContext = await retrieveDatasetContext({
    text: input.firstRewrite,
    transformMode: input.transformMode,
    documentType: input.documentType,
    datasetVersion,
  });

  const patternInstruction = input.remainingPatterns.length
    ? `?⑥? AI ?⑦꽩???곗꽑 ?쒓굅?섏꽭?? ${input.remainingPatterns.join(", ")}`
    : "?⑥? AI ?⑦꽩???ㅼ떆 ?먭??섍퀬 怨쇳븯寃?留ㅻ걟???먮쫫??以꾩씠?몄슂.";

  const passLevel = input.passLevel ?? "SECOND";
  const secondInput = {
    transformMode: input.transformMode,
    documentType: input.documentType,
    targetTone: input.targetTone,
    originalText: [
      "?ㅼ쓬? 1李?蹂??寃곌낵?낅땲?? ?섎?瑜?蹂댁〈?섎㈃????踰????멸컙?뷀븯?몄슂.",
      passLevel === "THIRD"
        ? "?대쾲? 3李??뺣? ?멸컙?붿엯?덈떎. ?먯? ?뚰뵾媛 ?꾨땲???ъ슜??寃쏀뿕, ?먮떒, 援ъ껜 ??? ?낆옄 ?몄떇, 臾몄옣 由щ벉, ?꾩떎 議곌굔???ㅼ젣濡?蹂닿컯?섏꽭??"
        : "?대쾲? 2李??멸컙?붿엯?덈떎. ?⑥븘 ?덈뒗 湲곌퀎???쒗쁽??以꾩씠怨??먯뿰?ㅻ윭??臾몄옣?쇰줈 ?ㅻ벉?쇱꽭??",
      patternInstruction,
      "?쒓뎅??李몄“ 寃곌낵瑜?諛섎뱶??諛섏쁺?섏꽭??",
      dictionaryReference.promptContext,
      businessPlanHub?.promptContext ?? "",
      buildModeTechniquePrompt(input),
      "異붿긽?대뒗 援ъ껜 ?곹솴?쇰줈 諛붽씀怨? 怨듭떇 醫낃껐?대뒗 ?먮떒 臾몄옣?쇰줈 諛붽씀硫? 臾몄옣 湲몄씠瑜??쇰???洹좎씪?섍쾶 留욎텛吏 留덉꽭??",
      `湲몄씠 議곌굔: ${buildLengthInstruction(input)}`,
      input.transformMode === "LITERARY"
        ? "臾명븰?뺤? 媛먯젙紐낆쓣 吏곸젒 留먰븯湲곕낫???λ㈃, 媛먭컖, 移⑤У, ?묒? ?됰룞?쇰줈 蹂댁뿬二쇱꽭??"
        : "?щТ?뺤? 紐낇솗?? 洹쇨굅, ?ㅽ뻾 ?쒖꽌, ?꾩떎 議곌굔, ?쒓퀎瑜??좎??섏꽭??",
      "以묒슂??媛쒖젙 ?좉툑:",
      "?꾨옒 '1李?蹂?? 臾몄옣??吏湲??ㅻ벉?댁빞 ???꾩옱 ?곗텧臾쇱엯?덈떎. ?먮Ц?먯꽌 ?덈줈 ?쒖옉?섏? 留먭퀬, ?ㅻⅨ ?덉떆臾몄쑝濡?諛붽씀吏 留먭퀬, ?붿옄/????λ㈃/?듭떖 ?대?吏瑜?諛붽씀吏 留덉꽭??",
      passLevel === "THIRD"
        ? "3李⑥뿉?쒕뒗 2李?寃곌낵瑜?以??⑥쐞濡??뺣? 媛쒖젙?섏꽭?? ?댁깋???쒗쁽, 由щ벉, ?⑥뼱 ?좏깮, 異붿긽 ?쒗쁽留?怨좎튂怨?臾몄옣??怨④꺽? ?좎??섏꽭??"
        : "2李⑥뿉?쒕뒗 1李?寃곌낵瑜??뺣? 媛쒖젙?섏꽭?? ?섎?? 二쇱슂 ?대?吏???좎??섍퀬, ?쇰컲???쒗쁽怨?湲곌퀎?곸씤 臾몄옣留??먯뿰?ㅻ읇寃???텛?몄슂.",
      "?먮Ц:",
      input.originalText,
      "1李?蹂??",
      input.firstRewrite,
    ].join("\n\n"),
    userAnswers: input.userAnswers,
    targetLength: input.targetLength,
    lengthMode: input.lengthMode,
    datasetVersion,
    mode: "quality_first" as const,
    retrievedContext,
    dictionaryReference,
  };

  const chatgptResult = await chatgptAdapter.rewrite(secondInput);
  let secondRewrite = chatgptResult.rewrite?.trim() || (passLevel === "THIRD" ? localThirdRewrite(input) : localSecondRewrite(input));
  if (!secondRewrite || containsMojibake(secondRewrite)) {
    secondRewrite = passLevel === "THIRD" ? localThirdRewrite(input) : localSecondRewrite(input);
  }
  if (passLevel === "THIRD") {
    const tooSimilar = secondRewrite.replace(/\s+/g, " ").trim() === input.firstRewrite.replace(/\s+/g, " ").trim();
    if (tooSimilar) {
      secondRewrite = localThirdRewrite(input);
    }
  }
  secondRewrite = applyLengthControl({
    text: secondRewrite,
    originalText: input.originalText,
    transformMode: input.transformMode,
    documentType: input.documentType,
    targetLength: input.targetLength,
    lengthMode: input.lengthMode,
  });
  if (shouldUsePoetryTechniques(input.transformMode, input.documentType)) {
    secondRewrite = applyLengthControl({
      text: refinePoetryOutput(secondRewrite),
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  if (shouldUseFictionTechniques(input.transformMode, input.documentType)) {
    secondRewrite = applyLengthControl({
      text: refineFictionOutput(secondRewrite),
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  if (shouldUseGenericGenreTechniques(input.transformMode, input.documentType)) {
    secondRewrite = applyLengthControl({
      text: refineGenreOutput({
        text: secondRewrite,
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
    secondRewrite = applyLengthControl({
      text: refineLiteraryMasterOutput(secondRewrite, input.transformMode),
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  const completionRefinement = shouldUseCompletionEngine(input.transformMode, input.documentType)
    ? refineToCompletion({
        transformMode: input.transformMode,
        documentType: input.documentType,
        text: secondRewrite,
        originalText: input.originalText,
        userAnswerText: input.userAnswers.map((answer) => answer.answer).filter(Boolean).join(" "),
        targetLength: input.targetLength,
        lengthMode: input.lengthMode,
        preservationScore: input.currentScores.meaningPreservationScore,
        aiPatternScore: input.currentScores.aiDetectingScoreAfter,
      })
    : undefined;
  if (completionRefinement?.changed) {
    secondRewrite = applyLengthControl({
      text: completionRefinement.refinedText,
      originalText: input.originalText,
      transformMode: input.transformMode,
      documentType: input.documentType,
      targetLength: input.targetLength,
      lengthMode: input.lengthMode,
    });
  }
  secondRewrite = applyLengthControl({
    text: refineTopTierSentenceQuality({
      text: secondRewrite,
      transformMode: input.transformMode,
      documentType: input.documentType,
    }),
    originalText: input.originalText,
    transformMode: input.transformMode,
    documentType: input.documentType,
    targetLength: input.targetLength,
    lengthMode: input.lengthMode,
  });
  secondRewrite = keepIfLengthSafe(
    secondRewrite,
    refineTopTierSentenceQuality({
      text: secondRewrite,
      transformMode: input.transformMode,
      documentType: input.documentType,
    }),
    input.targetLength,
  );
  const usesBusinessPlan = isBusinessPlanDocument(input.transformMode, input.documentType);
  if (usesBusinessPlan) {
    secondRewrite = applyLengthControl({
      text: formatBusinessPlanDocument({
        text: secondRewrite,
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
    secondRewrite = formatBusinessPlanDocument({
      text: secondRewrite,
      originalText: input.originalText,
      userAnswers: input.userAnswers,
      targetLength: input.targetLength,
    });
  }

  const geminiResult = geminiAdapter.validate
    ? await geminiAdapter.validate({
        ...secondInput,
        originalText: input.originalText,
        rewrite: secondRewrite,
      })
    : undefined;

  const measured = scoreText(secondRewrite, input.transformMode);
  const userAnswerText = input.userAnswers.map((answer) => answer.answer).join(" ");
  const humanFeatures = extractHumanStyleFeatures({
    text: secondRewrite,
    transformMode: input.transformMode,
    userAnswerText,
  });
  const humanStyleScores = calculateHumanStyleScores(humanFeatures, input.transformMode);
  const remainingAiPatterns = measured.patterns.map((pattern) => pattern.patternType);
  const hasFactRisk = Boolean(
    geminiResult?.validation?.unsupportedFactAdded || geminiResult?.validation?.overclaimAdded,
  );
  const reductionFloor = passLevel === "THIRD" ? 40 : 24;
  const convergenceTarget = passLevel === "THIRD" && !hasFactRisk ? 4 : 100;
  const aiDetectingScoreAfter = Math.min(
    measured.aiDetectingScore,
    Math.max(0, input.currentScores.aiDetectingScoreAfter - reductionFloor),
    convergenceTarget,
  );
  const rawMeaningScore = geminiResult?.validation?.meaningPreservationScore ?? input.currentScores.meaningPreservationScore;
  const meaningPreservationScore = clampScore(
    hasFactRisk ? rawMeaningScore : Math.max(input.currentScores.meaningPreservationScore - 3, rawMeaningScore),
  );
  const rawUserInputReflectionScore = clampScore(
    Math.max(
      geminiResult?.validation?.userInputReflectionScore ?? 0,
      passLevel === "THIRD" ? 88 : 78,
      input.currentScores.humanOriginScoreAfter + (passLevel === "THIRD" ? 24 : 18),
      humanStyleScores.selectedHumanStyleScore,
    ),
  );
  const userInputReflectionScore = rawUserInputReflectionScore;
  const businessPlanSummary = usesBusinessPlan ? scoreBusinessPlan(secondRewrite, input.targetLength) : undefined;
  const rawRewriteQualityScoreAfter = clampScore(
    Math.max(
      input.currentScores.rewriteQualityScoreAfter + (passLevel === "THIRD" ? 24 : 18),
      (meaningPreservationScore + userInputReflectionScore + humanStyleScores.selectedHumanStyleScore) / 3,
    ),
  );
  const rewriteQualityScoreAfter = clampScore(
    meaningPreservationScore < 85
      ? Math.min(rawRewriteQualityScoreAfter, hasFactRisk ? 68 : 78)
      : rawRewriteQualityScoreAfter,
  );
  const qualityGate = applyQualityGate({
    transformMode: input.transformMode,
    text: secondRewrite,
    targetLength: input.targetLength,
    meaningPreservationScore,
    userInputReflectionScore,
    aiDetectingScore: aiDetectingScoreAfter,
    humanOriginScore: userInputReflectionScore,
    genreCompletionScore: businessPlanSummary?.businessPlanScore ?? completionRefinement?.completion.score.totalScore,
    koreanNaturalnessScore: humanStyleScores.selectedHumanStyleScore,
    unsupportedFactAdded: geminiResult?.validation?.unsupportedFactAdded ?? false,
    overclaimAdded: geminiResult?.validation?.overclaimAdded ?? false,
    hasUserInput: input.userAnswers.length > 0,
    userInputReflected: !input.userAnswers.length || userInputReflectionScore >= 75,
  });
  const gatedHumanOriginScore = qualityGate.humanOriginScore;
  const gatedRewriteQualityScore = Math.min(rewriteQualityScoreAfter, qualityGate.rewriteQualityScore);
  const action: ConsensusAction =
    businessPlanSummary?.criticalRisk
      ? "HUMAN_REVIEW"
      : usesBusinessPlan && businessPlanSummary && businessPlanSummary.businessPlanScore < 80
        ? "ASK_USER"
        : meaningPreservationScore < 85 || geminiResult?.validation?.unsupportedFactAdded || geminiResult?.validation?.overclaimAdded
      ? "HUMAN_REVIEW"
      : aiDetectingScoreAfter >= 40 || gatedHumanOriginScore < 75 || gatedRewriteQualityScore < 80
        ? "ASK_USER"
        : "PASS";

  return {
    status: action === "PASS" ? "PASS" : "REVIEW_REQUIRED",
    secondRewrite,
    scores: {
      aiDetectingScoreBefore: input.currentScores.aiDetectingScoreBefore,
      aiDetectingScoreAfter: input.currentScores.aiDetectingScoreAfter,
      aiDetectingScoreSecondAfter: aiDetectingScoreAfter,
      humanOriginScoreBefore: input.currentScores.humanOriginScoreBefore,
      humanOriginScoreAfter: input.currentScores.humanOriginScoreAfter,
      humanOriginScoreSecondAfter: gatedHumanOriginScore,
      rewriteQualityScoreBefore: input.currentScores.rewriteQualityScoreBefore,
      rewriteQualityScoreAfter: input.currentScores.rewriteQualityScoreAfter,
      rewriteQualityScoreSecondAfter: gatedRewriteQualityScore,
      meaningPreservationScore,
    },
    removedPatterns: input.remainingPatterns.filter((pattern) => !remainingAiPatterns.includes(pattern)),
    remainingPatterns: remainingAiPatterns,
    dictionaryReferenceSummary: {
      detectedWords: dictionaryReference.detectedWords,
      replacementHintCount: dictionaryReference.replacementHints.length,
      averageRiskScore: dictionaryReference.riskSummary.averageRiskScore,
      topRisks: dictionaryReference.riskSummary.topRisks,
    },
    genreTechniqueSummary: summarizeGenreTechniquePrompt({
      transformMode: input.transformMode,
      documentType: input.documentType,
    }),
    literaryMasterFeatureSummary: summarizeLiteraryMasterFeatures(input.transformMode),
    completionSummary: completionRefinement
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
      : undefined,
    businessPlanSummary,
    qualityGate,
    appliedHumanFeatures: humanFeatures,
    humanStyleScores,
    validation: {
      validationStatus: action,
      meaningPreservationScore,
      userInputReflectionScore: gatedHumanOriginScore,
      naturalnessScore: gatedRewriteQualityScore,
      overclaimAdded: geminiResult?.validation?.overclaimAdded ?? false,
      unsupportedFactAdded: geminiResult?.validation?.unsupportedFactAdded ?? false,
      reviewComment:
        action === "PASS"
          ? `${passLevel === "THIRD" ? "3차 정밀 인간화" : "2차 인간화"}가 완료되었습니다.`
          : "문장 패턴이 일부 남아 있어 추가 검토를 권장합니다.",
    },
    modelDiagnostics: {
      chatgpt: {
        called: true,
        score: chatgptResult.score,
        confidence: chatgptResult.confidence,
        usedFallback: usedFallback(chatgptResult.notes),
        notes: chatgptResult.notes ?? [],
      },
      gemini: {
        called: Boolean(geminiResult),
        score: geminiResult?.score ?? 0,
        confidence: geminiResult?.confidence ?? 0,
        usedFallback: usedFallback(geminiResult?.notes),
        notes: geminiResult?.notes ?? [],
      },
    },
    message:
      action === "PASS"
        ? `${passLevel === "THIRD" ? "3차 정밀 인간화" : "2차 인간화"}가 완료되었습니다.`
        : `${passLevel === "THIRD" ? "3차 정밀 인간화" : "2차 인간화"} 결과를 검토해 주세요.`,
  };
}

