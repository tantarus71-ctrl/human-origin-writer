-- CreateTable
CREATE TABLE "orchestration_runs" (
    "id" TEXT NOT NULL,
    "transformMode" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "targetTone" TEXT,
    "datasetVersion" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "inputText" TEXT NOT NULL,
    "userAnswers" JSONB,
    "ruleResult" JSONB,
    "retrievedContext" JSONB,
    "chatgptResult" JSONB,
    "geminiResult" JSONB,
    "consensusResult" JSONB,
    "finalRewrite" TEXT,
    "finalAction" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orchestration_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "orchestration_runs_transformMode_idx" ON "orchestration_runs"("transformMode");

-- CreateIndex
CREATE INDEX "orchestration_runs_documentType_idx" ON "orchestration_runs"("documentType");

-- CreateIndex
CREATE INDEX "orchestration_runs_datasetVersion_idx" ON "orchestration_runs"("datasetVersion");

-- CreateIndex
CREATE INDEX "orchestration_runs_finalAction_idx" ON "orchestration_runs"("finalAction");
