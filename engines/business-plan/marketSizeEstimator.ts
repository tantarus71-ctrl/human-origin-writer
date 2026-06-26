import type { BusinessIdeaSnapshot, MarketSizeEstimate } from "./businessPlanHubTypes";

export function estimateMarketSize(idea: BusinessIdeaSnapshot): MarketSizeEstimate {
  const local = ["LOCAL_FNB", "TOURISM_LOCAL"].includes(idea.industry);
  return {
    method: local ? "TAM_SAM_SOM" : "BOTTOM_UP",
    formula: local
      ? {
          TAM: "전국 대상 고객 수 × 연간 평균 지출액",
          SAM: "진입 지역 대상 고객 수 × 연간 평균 지출액",
          SOM: "SAM × 현실적 점유율",
        }
      : {
          revenue: "유료 고객 수 × 과금 단가 × 결제 주기",
          reachableMarket: "초기 접근 가능 고객군 × 전환 가능성",
        },
    requiredData: local
      ? ["지역 인구", "업종 사업체 수", "평균 객단가", "월 방문 빈도", "경쟁 점포 수"]
      : ["초기 고객군 수", "유료 전환율", "월 구독료", "CAC", "이탈률"],
    dataSources: local
      ? ["KOSIS", "소상공인시장진흥공단 상가업소정보", "사용자 입력"]
      : ["KOSIS", "DART", "사용자 입력", "파일럿 사용 로그"],
    caveat: "근거 데이터가 연결되기 전까지 시장 규모는 확정 수치가 아니라 계산 방식과 필요 데이터로 표시한다.",
  };
}
