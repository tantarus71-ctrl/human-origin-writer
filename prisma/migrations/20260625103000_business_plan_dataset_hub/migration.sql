CREATE TABLE "business_ideas" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "oneLineSummary" TEXT,
  "industry" TEXT,
  "subIndustry" TEXT,
  "targetCustomer" TEXT,
  "problemStatement" TEXT,
  "solutionStatement" TEXT,
  "transformMode" TEXT NOT NULL DEFAULT 'OFFICE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "business_ideas_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "market_data_sources" (
  "id" TEXT NOT NULL,
  "sourceName" TEXT NOT NULL,
  "sourceType" TEXT NOT NULL,
  "provider" TEXT,
  "apiEndpoint" TEXT,
  "licenseNote" TEXT,
  "updateCycle" TEXT,
  "reliabilityGrade" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "market_data_sources_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "market_indicators" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "indicatorName" TEXT NOT NULL,
  "industry" TEXT,
  "region" TEXT,
  "period" TEXT,
  "value" DECIMAL(65,30),
  "unit" TEXT,
  "rawPayload" JSONB,
  "collectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "market_indicators_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "business_plan_sections" (
  "id" TEXT NOT NULL,
  "businessIdeaId" TEXT NOT NULL,
  "sectionType" TEXT NOT NULL,
  "title" TEXT,
  "draftText" TEXT,
  "finalText" TEXT,
  "completionScore" DOUBLE PRECISION,
  "evidenceScore" DOUBLE PRECISION,
  "riskScore" DOUBLE PRECISION,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "business_plan_sections_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "business_plan_evidence" (
  "id" TEXT NOT NULL,
  "sectionId" TEXT NOT NULL,
  "claimText" TEXT NOT NULL,
  "evidenceType" TEXT NOT NULL,
  "sourceId" TEXT,
  "indicatorId" TEXT,
  "evidenceSummary" TEXT,
  "confidenceScore" DOUBLE PRECISION,
  "citationRequired" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_plan_evidence_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "business_plan_questions" (
  "id" TEXT NOT NULL,
  "businessIdeaId" TEXT NOT NULL,
  "sectionType" TEXT NOT NULL,
  "questionText" TEXT NOT NULL,
  "inputType" TEXT NOT NULL,
  "priority" INTEGER NOT NULL DEFAULT 1,
  "isRequired" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_plan_questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "business_plan_assumptions" (
  "id" TEXT NOT NULL,
  "businessIdeaId" TEXT NOT NULL,
  "assumptionType" TEXT NOT NULL,
  "assumptionName" TEXT NOT NULL,
  "assumptionValue" DECIMAL(65,30),
  "unit" TEXT,
  "basis" TEXT,
  "confidenceScore" DOUBLE PRECISION,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_plan_assumptions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "financial_projection_rows" (
  "id" TEXT NOT NULL,
  "businessIdeaId" TEXT NOT NULL,
  "period" TEXT NOT NULL,
  "revenue" DECIMAL(65,30),
  "cogs" DECIMAL(65,30),
  "grossProfit" DECIMAL(65,30),
  "marketingCost" DECIMAL(65,30),
  "laborCost" DECIMAL(65,30),
  "operatingCost" DECIMAL(65,30),
  "operatingProfit" DECIMAL(65,30),
  "cashBalance" DECIMAL(65,30),
  "assumptions" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "financial_projection_rows_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "judge_questions" (
  "id" TEXT NOT NULL,
  "sectionType" TEXT NOT NULL,
  "industry" TEXT,
  "questionText" TEXT NOT NULL,
  "questionIntent" TEXT,
  "riskLevel" TEXT,
  "goodAnswerPattern" TEXT,
  "badAnswerPattern" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "judge_questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "business_plan_error_notes" (
  "id" TEXT NOT NULL,
  "businessIdeaId" TEXT NOT NULL,
  "sectionId" TEXT,
  "errorType" TEXT NOT NULL,
  "severity" DOUBLE PRECISION,
  "badText" TEXT,
  "correctedDirection" TEXT,
  "recommendedQuestion" TEXT,
  "status" TEXT NOT NULL DEFAULT 'OPEN',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "business_plan_error_notes_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "business_ideas_industry_idx" ON "business_ideas"("industry");
CREATE INDEX "business_ideas_subIndustry_idx" ON "business_ideas"("subIndustry");
CREATE INDEX "business_ideas_transformMode_idx" ON "business_ideas"("transformMode");
CREATE INDEX "market_data_sources_sourceType_idx" ON "market_data_sources"("sourceType");
CREATE INDEX "market_data_sources_provider_idx" ON "market_data_sources"("provider");
CREATE INDEX "market_data_sources_reliabilityGrade_idx" ON "market_data_sources"("reliabilityGrade");
CREATE INDEX "market_indicators_sourceId_idx" ON "market_indicators"("sourceId");
CREATE INDEX "market_indicators_indicatorName_idx" ON "market_indicators"("indicatorName");
CREATE INDEX "market_indicators_industry_idx" ON "market_indicators"("industry");
CREATE INDEX "market_indicators_region_idx" ON "market_indicators"("region");
CREATE INDEX "market_indicators_period_idx" ON "market_indicators"("period");
CREATE INDEX "business_plan_sections_businessIdeaId_idx" ON "business_plan_sections"("businessIdeaId");
CREATE INDEX "business_plan_sections_sectionType_idx" ON "business_plan_sections"("sectionType");
CREATE INDEX "business_plan_sections_completionScore_idx" ON "business_plan_sections"("completionScore");
CREATE INDEX "business_plan_evidence_sectionId_idx" ON "business_plan_evidence"("sectionId");
CREATE INDEX "business_plan_evidence_evidenceType_idx" ON "business_plan_evidence"("evidenceType");
CREATE INDEX "business_plan_evidence_sourceId_idx" ON "business_plan_evidence"("sourceId");
CREATE INDEX "business_plan_evidence_indicatorId_idx" ON "business_plan_evidence"("indicatorId");
CREATE INDEX "business_plan_questions_businessIdeaId_idx" ON "business_plan_questions"("businessIdeaId");
CREATE INDEX "business_plan_questions_sectionType_idx" ON "business_plan_questions"("sectionType");
CREATE INDEX "business_plan_questions_priority_idx" ON "business_plan_questions"("priority");
CREATE INDEX "business_plan_assumptions_businessIdeaId_idx" ON "business_plan_assumptions"("businessIdeaId");
CREATE INDEX "business_plan_assumptions_assumptionType_idx" ON "business_plan_assumptions"("assumptionType");
CREATE INDEX "business_plan_assumptions_confidenceScore_idx" ON "business_plan_assumptions"("confidenceScore");
CREATE INDEX "financial_projection_rows_businessIdeaId_idx" ON "financial_projection_rows"("businessIdeaId");
CREATE INDEX "financial_projection_rows_period_idx" ON "financial_projection_rows"("period");
CREATE INDEX "judge_questions_sectionType_idx" ON "judge_questions"("sectionType");
CREATE INDEX "judge_questions_industry_idx" ON "judge_questions"("industry");
CREATE INDEX "judge_questions_riskLevel_idx" ON "judge_questions"("riskLevel");
CREATE INDEX "business_plan_error_notes_businessIdeaId_idx" ON "business_plan_error_notes"("businessIdeaId");
CREATE INDEX "business_plan_error_notes_sectionId_idx" ON "business_plan_error_notes"("sectionId");
CREATE INDEX "business_plan_error_notes_errorType_idx" ON "business_plan_error_notes"("errorType");
CREATE INDEX "business_plan_error_notes_status_idx" ON "business_plan_error_notes"("status");

ALTER TABLE "market_indicators" ADD CONSTRAINT "market_indicators_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "market_data_sources"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "business_plan_sections" ADD CONSTRAINT "business_plan_sections_businessIdeaId_fkey" FOREIGN KEY ("businessIdeaId") REFERENCES "business_ideas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "business_plan_evidence" ADD CONSTRAINT "business_plan_evidence_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "business_plan_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "business_plan_evidence" ADD CONSTRAINT "business_plan_evidence_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "market_data_sources"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "business_plan_evidence" ADD CONSTRAINT "business_plan_evidence_indicatorId_fkey" FOREIGN KEY ("indicatorId") REFERENCES "market_indicators"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "business_plan_questions" ADD CONSTRAINT "business_plan_questions_businessIdeaId_fkey" FOREIGN KEY ("businessIdeaId") REFERENCES "business_ideas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "business_plan_assumptions" ADD CONSTRAINT "business_plan_assumptions_businessIdeaId_fkey" FOREIGN KEY ("businessIdeaId") REFERENCES "business_ideas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "financial_projection_rows" ADD CONSTRAINT "financial_projection_rows_businessIdeaId_fkey" FOREIGN KEY ("businessIdeaId") REFERENCES "business_ideas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "business_plan_error_notes" ADD CONSTRAINT "business_plan_error_notes_businessIdeaId_fkey" FOREIGN KEY ("businessIdeaId") REFERENCES "business_ideas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "business_plan_error_notes" ADD CONSTRAINT "business_plan_error_notes_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "business_plan_sections"("id") ON DELETE SET NULL ON UPDATE CASCADE;
