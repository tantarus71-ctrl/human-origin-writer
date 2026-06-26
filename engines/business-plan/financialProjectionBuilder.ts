import type { FinancialProjectionDraft, RevenueModelDraft } from "./businessPlanHubTypes";

export function buildFinancialProjection(revenueModel: RevenueModelDraft): FinancialProjectionDraft[] {
  const baseRevenue = revenueModel.businessType === "SAAS" ? 12000000 : 18000000;
  return [1, 2, 3].map((year) => {
    const revenue = baseRevenue * year;
    const cogs = Math.round(revenue * 0.28);
    const marketingCost = Math.round(revenue * 0.18);
    const laborCost = Math.round(revenue * 0.32);
    const operatingCost = Math.round(revenue * 0.16);
    const grossProfit = revenue - cogs;
    const operatingProfit = grossProfit - marketingCost - laborCost - operatingCost;
    return {
      period: `${year}년차`,
      revenue,
      cogs,
      grossProfit,
      marketingCost,
      laborCost,
      operatingCost,
      operatingProfit,
      cashBalance: Math.max(0, operatingProfit),
      assumptions: {
        mock: true,
        caution: "사용자 입력 또는 실제 자료가 없으므로 확정 수치가 아니라 검토용 mock 추정이다.",
        revenueFormula: revenueModel.revenueFormula,
      },
    };
  });
}
