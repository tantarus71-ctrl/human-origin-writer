import type { BusinessPlanHubResult } from "./businessPlanHubTypes";

function scoreHas(count: number, max: number) {
  return Math.round(Math.min(100, (count / max) * 100));
}

export function calculateBusinessPlanHubScore(result: Omit<BusinessPlanHubResult, "completionScore" | "scoreBreakdown" | "promptContext">) {
  const text = [
    result.businessIdea.problemStatement,
    result.businessIdea.targetCustomer,
    result.businessIdea.solutionStatement,
    result.revenueModel.revenueFormula,
    result.marketSizeEstimate.method,
  ].join(" ");
  const problemClarity = /문제|불편|반복|한계|비용|시간/.test(text) ? 82 : 58;
  const customerSpecificity = /고객|사용자|구매자|고객센터|운영팀/.test(text) ? 80 : 54;
  const solutionClarity = /MVP|기능|서비스|플랫폼|AI|제공/.test(text) ? 78 : 56;
  const marketEvidence = scoreHas(result.externalEvidence.length, 6);
  const revenueReality = result.revenueModel.requiredAssumptions.length >= 4 ? 82 : 62;
  const competition = result.externalEvidence.some((item) => item.source === "DART" || item.source === "COMMERCIAL_AREA") ? 76 : 54;
  const execution = result.requiredQuestions.some((item) => item.sectionType === "GO_TO_MARKET") ? 78 : 58;
  const financial = result.financialProjection.length >= 3 ? 80 : 52;
  const risk = result.riskNotes.length ? 68 : 84;
  const writing = 82;

  const scoreBreakdown = {
    problemClarity,
    customerSpecificity,
    solutionClarity,
    marketEvidence,
    revenueReality,
    competition,
    execution,
    financial,
    risk,
    writing,
  };

  const completionScore = Math.round(
    problemClarity * 0.12
    + customerSpecificity * 0.1
    + solutionClarity * 0.1
    + marketEvidence * 0.12
    + revenueReality * 0.12
    + competition * 0.1
    + execution * 0.1
    + financial * 0.1
    + risk * 0.07
    + writing * 0.07,
  );

  return { completionScore, scoreBreakdown };
}
