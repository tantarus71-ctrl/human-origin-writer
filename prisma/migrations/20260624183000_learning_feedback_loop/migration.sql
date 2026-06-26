CREATE TABLE IF NOT EXISTS "transformation_logs" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "documentId" TEXT,
  "sentenceId" TEXT,
  "runId" TEXT,
  "transformMode" TEXT NOT NULL,
  "genre" TEXT,
  "originalText" TEXT NOT NULL,
  "firstRewrite" TEXT,
  "secondRewrite" TEXT,
  "finalText" TEXT,
  "userAnswers" JSONB,
  "ruleResult" JSONB,
  "modelResult" JSONB,
  "validation" JSONB,
  "consensusResult" JSONB,
  "userAction" TEXT NOT NULL DEFAULT 'GENERATED',
  "qualityGrade" TEXT NOT NULL DEFAULT 'C',
  "approvedForDataset" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "transformation_logs_document_idx" ON "transformation_logs" ("documentId");
CREATE INDEX IF NOT EXISTS "transformation_logs_run_idx" ON "transformation_logs" ("runId");
CREATE INDEX IF NOT EXISTS "transformation_logs_mode_idx" ON "transformation_logs" ("transformMode");
CREATE INDEX IF NOT EXISTS "transformation_logs_genre_idx" ON "transformation_logs" ("genre");
CREATE INDEX IF NOT EXISTS "transformation_logs_action_idx" ON "transformation_logs" ("userAction");
CREATE INDEX IF NOT EXISTS "transformation_logs_grade_idx" ON "transformation_logs" ("qualityGrade");

CREATE TABLE IF NOT EXISTS "transformation_scores" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "logId" TEXT NOT NULL UNIQUE,
  "aiDetectingBefore" DOUBLE PRECISION,
  "aiDetectingAfter" DOUBLE PRECISION,
  "humanOriginBefore" DOUBLE PRECISION,
  "humanOriginAfter" DOUBLE PRECISION,
  "genreCompletionScore" DOUBLE PRECISION,
  "meaningPreservationScore" DOUBLE PRECISION,
  "rewriteQualityScore" DOUBLE PRECISION,
  "clicheRiskScore" DOUBLE PRECISION,
  "rawScores" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "transformation_scores_logId_fkey" FOREIGN KEY ("logId") REFERENCES "transformation_logs"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "transformation_scores_ai_after_idx" ON "transformation_scores" ("aiDetectingAfter");
CREATE INDEX IF NOT EXISTS "transformation_scores_human_after_idx" ON "transformation_scores" ("humanOriginAfter");
CREATE INDEX IF NOT EXISTS "transformation_scores_completion_idx" ON "transformation_scores" ("genreCompletionScore");

CREATE TABLE IF NOT EXISTS "error_notes" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "logId" TEXT NOT NULL,
  "errorType" TEXT NOT NULL,
  "errorGroup" TEXT NOT NULL,
  "severity" DOUBLE PRECISION NOT NULL,
  "detectedBy" TEXT NOT NULL,
  "explanation" TEXT,
  "badText" TEXT,
  "correctedText" TEXT,
  "recommendedFix" TEXT,
  "status" TEXT NOT NULL DEFAULT 'OPEN',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "error_notes_logId_fkey" FOREIGN KEY ("logId") REFERENCES "transformation_logs"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "error_notes_log_idx" ON "error_notes" ("logId");
CREATE INDEX IF NOT EXISTS "error_notes_type_idx" ON "error_notes" ("errorType");
CREATE INDEX IF NOT EXISTS "error_notes_group_idx" ON "error_notes" ("errorGroup");
CREATE INDEX IF NOT EXISTS "error_notes_status_idx" ON "error_notes" ("status");

CREATE TABLE IF NOT EXISTS "dataset_improvement_queue" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "sourceLogId" TEXT NOT NULL,
  "candidateType" TEXT NOT NULL,
  "genre" TEXT,
  "transformMode" TEXT,
  "originalText" TEXT,
  "badRewrite" TEXT,
  "goodRewrite" TEXT,
  "labels" JSONB,
  "scores" JSONB,
  "reviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
  "approvedForTraining" BOOLEAN NOT NULL DEFAULT false,
  "qualityGrade" TEXT NOT NULL DEFAULT 'C',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "dataset_improvement_queue_sourceLogId_fkey" FOREIGN KEY ("sourceLogId") REFERENCES "transformation_logs"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "dataset_improvement_queue_log_idx" ON "dataset_improvement_queue" ("sourceLogId");
CREATE INDEX IF NOT EXISTS "dataset_improvement_queue_type_idx" ON "dataset_improvement_queue" ("candidateType");
CREATE INDEX IF NOT EXISTS "dataset_improvement_queue_genre_idx" ON "dataset_improvement_queue" ("genre");
CREATE INDEX IF NOT EXISTS "dataset_improvement_queue_mode_idx" ON "dataset_improvement_queue" ("transformMode");
CREATE INDEX IF NOT EXISTS "dataset_improvement_queue_review_idx" ON "dataset_improvement_queue" ("reviewStatus");
CREATE INDEX IF NOT EXISTS "dataset_improvement_queue_approved_idx" ON "dataset_improvement_queue" ("approvedForTraining");

CREATE TABLE IF NOT EXISTS "engine_update_history" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "updateType" TEXT NOT NULL,
  "targetEngine" TEXT NOT NULL,
  "beforeVersion" TEXT,
  "afterVersion" TEXT,
  "sourceErrorCount" INTEGER,
  "summary" TEXT,
  "metricsBefore" JSONB,
  "metricsAfter" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "engine_update_history_type_idx" ON "engine_update_history" ("updateType");
CREATE INDEX IF NOT EXISTS "engine_update_history_engine_idx" ON "engine_update_history" ("targetEngine");
