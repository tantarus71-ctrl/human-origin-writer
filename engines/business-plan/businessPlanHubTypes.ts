import type { NormalizedMarketIndicator } from "@/engines/external-data/externalDataAdapterTypes";

export type BusinessPlanHubInput = {
  text: string;
  userAnswers?: Array<{ inputType: string; answer: string }>;
  region?: string;
  targetLength?: number;
};

export type BusinessIdeaSnapshot = {
  title: string;
  oneLineSummary: string;
  industry: string;
  subIndustry?: string;
  targetCustomer: string;
  problemStatement: string;
  solutionStatement: string;
};

export type BusinessPlanHubQuestion = {
  sectionType: string;
  questionText: string;
  inputType: string;
  priority: number;
  isRequired: boolean;
};

export type BusinessPlanAssumptionDraft = {
  assumptionType: string;
  assumptionName: string;
  assumptionValue?: number;
  unit?: string;
  basis: string;
  confidenceScore: number;
};

export type FinancialProjectionDraft = {
  period: string;
  revenue?: number;
  cogs?: number;
  grossProfit?: number;
  marketingCost?: number;
  laborCost?: number;
  operatingCost?: number;
  operatingProfit?: number;
  cashBalance?: number;
  assumptions: Record<string, unknown>;
};

export type JudgeQuestionDraft = {
  sectionType: string;
  industry?: string;
  questionText: string;
  questionIntent: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  goodAnswerPattern: string;
  badAnswerPattern: string;
};

export type BusinessPlanErrorNoteDraft = {
  sectionType?: string;
  errorType: string;
  severity: number;
  badText?: string;
  correctedDirection: string;
  recommendedQuestion: string;
};

export type MarketSizeEstimate = {
  method: "TAM_SAM_SOM" | "BOTTOM_UP" | "ASSUMPTION_REQUIRED";
  formula: Record<string, string>;
  requiredData: string[];
  dataSources: string[];
  caveat: string;
};

export type RevenueModelDraft = {
  businessType: string;
  revenueFormula: string;
  requiredAssumptions: string[];
  riskChecks: string[];
};

export type BusinessPlanHubResult = {
  businessIdea: BusinessIdeaSnapshot;
  requiredQuestions: BusinessPlanHubQuestion[];
  externalEvidence: NormalizedMarketIndicator[];
  marketSizeEstimate: MarketSizeEstimate;
  revenueModel: RevenueModelDraft;
  financialProjection: FinancialProjectionDraft[];
  judgeQuestions: JudgeQuestionDraft[];
  riskNotes: BusinessPlanErrorNoteDraft[];
  completionScore: number;
  scoreBreakdown: Record<string, number>;
  promptContext: string;
};
