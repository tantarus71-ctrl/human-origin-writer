import { fetchMockExternalIndicators } from "@/engines/external-data/mockExternalDataAdapters";
import { classifyBusinessIdea } from "./businessIdeaClassifier";
import { generateBusinessPlanErrorNotes } from "./businessPlanErrorNoteGenerator";
import { calculateBusinessPlanHubScore } from "./businessPlanScoreCalculator";
import { buildFinancialProjection } from "./financialProjectionBuilder";
import { generateBusinessPlanQuestions, generateJudgeQuestions } from "./investorQuestionGenerator";
import { estimateMarketSize } from "./marketSizeEstimator";
import { buildRevenueModel } from "./revenueModelBuilder";
import type { BusinessPlanAssumptionDraft, BusinessPlanHubInput, BusinessPlanHubResult } from "./businessPlanHubTypes";

function buildAssumptions(revenueModel: ReturnType<typeof buildRevenueModel>): BusinessPlanAssumptionDraft[] {
  return revenueModel.requiredAssumptions.map((name) => ({
    assumptionType: name.includes("전환") ? "CONVERSION_RATE" : name.includes("단가") || name.includes("구독료") ? "PRICE" : "ASSUMPTION_REQUIRED",
    assumptionName: name,
    basis: "사용자 입력 또는 외부 근거 연결 필요",
    confidenceScore: 0.45,
  }));
}

function buildPromptContext(result: Omit<BusinessPlanHubResult, "promptContext">) {
  return [
    "[Business Plan Dataset Hub Reference]",
    `업종: ${result.businessIdea.industry}`,
    `고객: ${result.businessIdea.targetCustomer}`,
    `문제: ${result.businessIdea.problemStatement}`,
    `솔루션: ${result.businessIdea.solutionStatement}`,
    `시장 추정 방식: ${result.marketSizeEstimate.method}`,
    `시장 필요 데이터: ${result.marketSizeEstimate.requiredData.join(", ")}`,
    `수익 공식: ${result.revenueModel.revenueFormula}`,
    `필수 가정: ${result.revenueModel.requiredAssumptions.join(", ")}`,
    `외부 근거 후보: ${result.externalEvidence.map((item) => `${item.source}:${item.indicatorName}`).join(" / ")}`,
    `심사 예상 질문: ${result.judgeQuestions.map((item) => item.questionText).join(" / ")}`,
    `오답노트: ${result.riskNotes.map((item) => `${item.errorType}-${item.correctedDirection}`).join(" / ") || "현재 자동 생성된 치명 오답 없음"}`,
    "규칙: 근거 없는 수치, 매출, 고객 수, 시장 규모는 확정값으로 쓰지 말고 [추가 확인 필요] 또는 [가정 필요]로 표시한다.",
  ].join("\n");
}

export async function buildBusinessPlanDatasetHub(input: BusinessPlanHubInput): Promise<BusinessPlanHubResult> {
  const businessIdea = classifyBusinessIdea(input);
  const requiredQuestions = generateBusinessPlanQuestions();
  const externalEvidence = await fetchMockExternalIndicators({
    industry: businessIdea.industry,
    region: input.region,
    keywords: [businessIdea.oneLineSummary, businessIdea.problemStatement, businessIdea.solutionStatement],
  });
  const marketSizeEstimate = estimateMarketSize(businessIdea);
  const revenueModel = buildRevenueModel(businessIdea);
  const financialProjection = buildFinancialProjection(revenueModel);
  const judgeQuestions = generateJudgeQuestions(businessIdea);
  const assumptions = buildAssumptions(revenueModel);
  const riskNotes = [
    ...generateBusinessPlanErrorNotes({ idea: businessIdea, text: input.text, revenueModel }),
    ...assumptions
      .filter((item) => item.confidenceScore < 0.5)
      .slice(0, 2)
      .map((item) => ({
        errorType: "REVENUE_ASSUMPTION_WEAK",
        severity: 0.72,
        correctedDirection: `${item.assumptionName} 가정의 근거를 사용자 입력 또는 외부 데이터로 보강한다.`,
        recommendedQuestion: `${item.assumptionName}의 기준은 무엇입니까?`,
      })),
  ];

  const partial = {
    businessIdea,
    requiredQuestions,
    externalEvidence,
    marketSizeEstimate,
    revenueModel,
    financialProjection,
    judgeQuestions,
    riskNotes,
  };
  const { completionScore, scoreBreakdown } = calculateBusinessPlanHubScore(partial);
  const result = { ...partial, completionScore, scoreBreakdown };
  return {
    ...result,
    promptContext: buildPromptContext(result),
  };
}
