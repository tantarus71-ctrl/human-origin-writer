import type { BusinessIdeaSnapshot, RevenueModelDraft } from "./businessPlanHubTypes";

export function buildRevenueModel(idea: BusinessIdeaSnapshot): RevenueModelDraft {
  if (idea.industry === "LOCAL_FNB") {
    return {
      businessType: "LOCAL_FNB",
      revenueFormula: "객단가 × 월 방문 고객 수 × 재방문율",
      requiredAssumptions: ["평균 객단가", "월 방문 수", "재방문율", "원가율", "임대료"],
      riskChecks: ["상권 포화도", "객단가 저항", "원재료비 상승", "평일/주말 수요 차이"],
    };
  }

  return {
    businessType: "SAAS",
    revenueFormula: "월 구독료 × 유료 고객 수",
    requiredAssumptions: ["무료 사용자 수", "유료 전환율", "월 구독료", "이탈률", "고객 획득 비용"],
    riskChecks: ["전환율 과장 여부", "가격 저항", "CAC 회수기간", "B2B 영업 기간"],
  };
}
