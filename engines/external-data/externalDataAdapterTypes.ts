export type ExternalDataSourceKey =
  | "KOSIS"
  | "ECOS"
  | "DART"
  | "COMMERCIAL_AREA"
  | "FRANCHISE_INFO"
  | "TOURISM"
  | "DATA_GO_KR";

export type NormalizedMarketIndicator = {
  source: ExternalDataSourceKey;
  indicatorName: string;
  industry?: string;
  region?: string;
  period?: string;
  value?: number;
  unit?: string;
  confidence: number;
  evidenceUse: string;
  rawPayload?: Record<string, unknown>;
};

export type ExternalDataQuery = {
  industry?: string;
  region?: string;
  keywords: string[];
};

export type ExternalDataAdapter = {
  source: ExternalDataSourceKey;
  displayName: string;
  sourceType: string;
  provider: string;
  reliabilityGrade: "A" | "B" | "C";
  fetchIndicators(query: ExternalDataQuery): Promise<NormalizedMarketIndicator[]>;
};
