import type { ExternalDataAdapter, ExternalDataQuery, NormalizedMarketIndicator } from "./externalDataAdapterTypes";

function pickIndustry(query: ExternalDataQuery) {
  return query.industry || "미분류 업종";
}

function pickRegion(query: ExternalDataQuery) {
  return query.region || "전국";
}

export const externalDataAdapters: ExternalDataAdapter[] = [
  {
    source: "KOSIS",
    displayName: "KOSIS 지역/업종 통계",
    sourceType: "PUBLIC_STATISTICS_API",
    provider: "KOSIS",
    reliabilityGrade: "A",
    async fetchIndicators(query) {
      return [
        {
          source: "KOSIS",
          indicatorName: "업종별 사업체 수",
          industry: pickIndustry(query),
          region: pickRegion(query),
          period: "최근 연도",
          unit: "개",
          confidence: 0.88,
          evidenceUse: "시장 규모와 진입 가능성의 기본 근거",
          rawPayload: { mock: true, requiredData: ["업종", "지역", "사업체 수"] },
        },
      ];
    },
  },
  {
    source: "ECOS",
    displayName: "한국은행 ECOS 거시지표",
    sourceType: "MACRO_ECONOMIC_API",
    provider: "Bank of Korea",
    reliabilityGrade: "A",
    async fetchIndicators(query) {
      return [
        {
          source: "ECOS",
          indicatorName: "소비자물가/금리 리스크",
          industry: pickIndustry(query),
          region: "전국",
          period: "최근 월",
          unit: "index/rate",
          confidence: 0.84,
          evidenceUse: "가격 정책, 비용 상승, 소비 둔화 리스크 검토",
          rawPayload: { mock: true, requiredData: ["금리", "물가", "소비 지표"] },
        },
      ];
    },
  },
  {
    source: "DART",
    displayName: "DART 경쟁사/공시 벤치마크",
    sourceType: "DISCLOSURE_API",
    provider: "Financial Supervisory Service",
    reliabilityGrade: "A",
    async fetchIndicators(query) {
      return [
        {
          source: "DART",
          indicatorName: "경쟁사 사업부문/재무 벤치마크",
          industry: pickIndustry(query),
          region: "국내",
          period: "최근 사업보고서",
          unit: "benchmark",
          confidence: 0.82,
          evidenceUse: "경쟁사 분석, 매출 구조, 리스크 문장 보강",
          rawPayload: { mock: true, requiredData: ["사업부문", "매출", "위험요인"] },
        },
      ];
    },
  },
  {
    source: "COMMERCIAL_AREA",
    displayName: "상가업소/상권 정보",
    sourceType: "COMMERCIAL_AREA_API",
    provider: "Data.go.kr",
    reliabilityGrade: "B",
    async fetchIndicators(query) {
      return [
        {
          source: "COMMERCIAL_AREA",
          indicatorName: "상권 내 동종 업소 수",
          industry: pickIndustry(query),
          region: pickRegion(query),
          period: "최근 기준",
          unit: "개",
          confidence: 0.78,
          evidenceUse: "입지, 경쟁 밀도, 오프라인 수요 검토",
          rawPayload: { mock: true, requiredData: ["반경", "업종", "점포 수"] },
        },
      ];
    },
  },
  {
    source: "FRANCHISE_INFO",
    displayName: "공정위 가맹정보",
    sourceType: "FRANCHISE_DISCLOSURE_API",
    provider: "Data.go.kr",
    reliabilityGrade: "B",
    async fetchIndicators(query) {
      return [
        {
          source: "FRANCHISE_INFO",
          indicatorName: "가맹점 변동/가맹비 벤치마크",
          industry: pickIndustry(query),
          period: "등록 공개본",
          unit: "benchmark",
          confidence: 0.76,
          evidenceUse: "프랜차이즈 확장성, 비용 구조, 폐점 리스크 검토",
          rawPayload: { mock: true, requiredData: ["가맹점 수", "신규/폐점", "가맹비"] },
        },
      ];
    },
  },
  {
    source: "TOURISM",
    displayName: "한국관광 데이터",
    sourceType: "TOURISM_CONTENT_API",
    provider: "Visit Korea",
    reliabilityGrade: "B",
    async fetchIndicators(query) {
      return [
        {
          source: "TOURISM",
          indicatorName: "지역 방문/관광 수요",
          industry: pickIndustry(query),
          region: pickRegion(query),
          period: "최근 기준",
          unit: "traffic",
          confidence: 0.74,
          evidenceUse: "지역 관광, 로컬 콘텐츠, 체험 서비스 수요 근거",
          rawPayload: { mock: true, requiredData: ["방문 수요", "관광 콘텐츠", "지역 관심도"] },
        },
      ];
    },
  },
];

export async function fetchMockExternalIndicators(query: ExternalDataQuery): Promise<NormalizedMarketIndicator[]> {
  const results = await Promise.all(externalDataAdapters.map((adapter) => adapter.fetchIndicators(query)));
  return results.flat();
}
