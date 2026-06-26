import type { BusinessIdeaSnapshot, BusinessPlanErrorNoteDraft, RevenueModelDraft } from "./businessPlanHubTypes";

export function generateBusinessPlanErrorNotes(input: {
  idea: BusinessIdeaSnapshot;
  text: string;
  revenueModel: RevenueModelDraft;
}): BusinessPlanErrorNoteDraft[] {
  const notes: BusinessPlanErrorNoteDraft[] = [];
  const text = input.text;

  if (!/고객|타깃|구매자|사용자/.test(text)) {
    notes.push({
      sectionType: "CUSTOMER",
      errorType: "CUSTOMER_UNCLEAR",
      severity: 0.82,
      correctedDirection: "구매자와 실제 사용자를 분리하고 초기 고객 1순위를 지정한다.",
      recommendedQuestion: "돈을 내는 고객과 실제 사용자는 각각 누구입니까?",
    });
  }
  if (!/수익|과금|가격|매출|구독/.test(text)) {
    notes.push({
      sectionType: "BUSINESS_MODEL",
      errorType: "REVENUE_ASSUMPTION_WEAK",
      severity: 0.86,
      correctedDirection: `${input.revenueModel.revenueFormula} 기준으로 과금 단위와 가격 가정을 보강한다.`,
      recommendedQuestion: "과금 단위와 단가, 결제 주기는 무엇입니까?",
    });
  }
  if (!/리스크|위험|대응|실패/.test(text)) {
    notes.push({
      sectionType: "RISK",
      errorType: "RISK_UNDERSTATED",
      severity: 0.78,
      correctedDirection: "고객 검증, 비용, 운영, 경쟁 리스크와 대응책을 함께 쓴다.",
      recommendedQuestion: "가장 큰 실패 가능성과 대응 방식은 무엇입니까?",
    });
  }
  if (/성공할 것이다|큰 성장|압도적|무조건|확정/.test(text)) {
    notes.push({
      errorType: "FINANCIAL_OVERCLAIM",
      severity: 0.9,
      badText: text.match(/성공할 것이다|큰 성장|압도적|무조건|확정/)?.[0],
      correctedDirection: "성과를 단정하지 말고 검증 지표와 가정으로 낮춘다.",
      recommendedQuestion: "이 성과를 확인할 지표와 검증 기간은 무엇입니까?",
    });
  }

  return notes;
}
