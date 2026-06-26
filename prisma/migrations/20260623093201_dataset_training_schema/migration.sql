/*
  Warnings:

  - You are about to drop the `ConsensusLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DatasetRecord` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DetectedPattern` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Document` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `DocumentReport` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `FictionAnalysis` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `LiteraryAnalysis` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `LiteraryRewriteLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ModelRun` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProblemType` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Question` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RewriteLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Sentence` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SentenceScore` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserInput` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "DetectedPattern" DROP CONSTRAINT "DetectedPattern_sentenceId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentReport" DROP CONSTRAINT "DocumentReport_documentId_fkey";

-- DropForeignKey
ALTER TABLE "FictionAnalysis" DROP CONSTRAINT "FictionAnalysis_documentId_fkey";

-- DropForeignKey
ALTER TABLE "LiteraryAnalysis" DROP CONSTRAINT "LiteraryAnalysis_documentId_fkey";

-- DropForeignKey
ALTER TABLE "LiteraryAnalysis" DROP CONSTRAINT "LiteraryAnalysis_sentenceId_fkey";

-- DropForeignKey
ALTER TABLE "LiteraryRewriteLog" DROP CONSTRAINT "LiteraryRewriteLog_documentId_fkey";

-- DropForeignKey
ALTER TABLE "ProblemType" DROP CONSTRAINT "ProblemType_sentenceId_fkey";

-- DropForeignKey
ALTER TABLE "Question" DROP CONSTRAINT "Question_sentenceId_fkey";

-- DropForeignKey
ALTER TABLE "RewriteLog" DROP CONSTRAINT "RewriteLog_sentenceId_fkey";

-- DropForeignKey
ALTER TABLE "Sentence" DROP CONSTRAINT "Sentence_documentId_fkey";

-- DropForeignKey
ALTER TABLE "SentenceScore" DROP CONSTRAINT "SentenceScore_sentenceId_fkey";

-- DropForeignKey
ALTER TABLE "UserInput" DROP CONSTRAINT "UserInput_questionId_fkey";

-- DropForeignKey
ALTER TABLE "UserInput" DROP CONSTRAINT "UserInput_sentenceId_fkey";

-- DropTable
DROP TABLE "ConsensusLog";

-- DropTable
DROP TABLE "DatasetRecord";

-- DropTable
DROP TABLE "DetectedPattern";

-- DropTable
DROP TABLE "Document";

-- DropTable
DROP TABLE "DocumentReport";

-- DropTable
DROP TABLE "FictionAnalysis";

-- DropTable
DROP TABLE "LiteraryAnalysis";

-- DropTable
DROP TABLE "LiteraryRewriteLog";

-- DropTable
DROP TABLE "ModelRun";

-- DropTable
DROP TABLE "ProblemType";

-- DropTable
DROP TABLE "Question";

-- DropTable
DROP TABLE "RewriteLog";

-- DropTable
DROP TABLE "Sentence";

-- DropTable
DROP TABLE "SentenceScore";

-- DropTable
DROP TABLE "UserInput";

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "title" TEXT,
    "transformMode" TEXT NOT NULL DEFAULT 'OFFICE',
    "originalText" TEXT NOT NULL,
    "finalText" TEXT,
    "documentType" TEXT NOT NULL,
    "targetTone" TEXT NOT NULL,
    "documentAiScore" DOUBLE PRECISION,
    "humanScore" DOUBLE PRECISION,
    "meaningScore" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'ANALYZED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sentences" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "paragraphIndex" INTEGER NOT NULL,
    "sentenceIndex" INTEGER NOT NULL,
    "originalText" TEXT NOT NULL,
    "rewrittenText" TEXT,
    "aiPatternScore" DOUBLE PRECISION,
    "editNecessityScore" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'REQUIRES_INPUT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sentences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sentence_scores" (
    "id" TEXT NOT NULL,
    "sentenceId" TEXT NOT NULL,
    "genericnessScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "abstractionScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "specificityDeficitScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "evidenceDeficitScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "humanVoiceAbsenceScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "formulaicEndingScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "semanticThinnessScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "redundancyScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "toneMismatchScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sentence_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "detected_patterns" (
    "id" TEXT NOT NULL,
    "sentenceId" TEXT NOT NULL,
    "patternType" TEXT NOT NULL,
    "matchedText" TEXT NOT NULL,
    "severity" DOUBLE PRECISION NOT NULL,
    "startOffset" INTEGER,
    "endOffset" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "detected_patterns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "problem_types" (
    "id" TEXT NOT NULL,
    "sentenceId" TEXT NOT NULL,
    "problemType" TEXT NOT NULL,
    "severity" DOUBLE PRECISION NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "problem_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" TEXT NOT NULL,
    "sentenceId" TEXT NOT NULL,
    "questionText" TEXT NOT NULL,
    "inputType" TEXT NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_inputs" (
    "id" TEXT NOT NULL,
    "sentenceId" TEXT NOT NULL,
    "questionId" TEXT,
    "answerText" TEXT NOT NULL,
    "inputType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_inputs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rewrite_logs" (
    "id" TEXT NOT NULL,
    "sentenceId" TEXT NOT NULL,
    "beforeText" TEXT NOT NULL,
    "afterText" TEXT NOT NULL,
    "rewriteReason" TEXT,
    "meaningScore" DOUBLE PRECISION,
    "userInputReflectionScore" DOUBLE PRECISION,
    "humanContributionScore" DOUBLE PRECISION,
    "validationStatus" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rewrite_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_reports" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "totalSentences" INTEGER NOT NULL,
    "highRiskSentences" INTEGER NOT NULL,
    "requiredInputCount" INTEGER NOT NULL,
    "completedInputCount" INTEGER NOT NULL,
    "autoGeneratedDensity" DOUBLE PRECISION,
    "humanOriginCoverage" DOUBLE PRECISION,
    "finalStatus" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "literary_analysis" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "sentenceId" TEXT,
    "genre" TEXT NOT NULL,
    "sensoryScore" DOUBLE PRECISION,
    "imageryScore" DOUBLE PRECISION,
    "emotionalSubtextScore" DOUBLE PRECISION,
    "rhythmScore" DOUBLE PRECISION,
    "sceneScore" DOUBLE PRECISION,
    "authorialVoiceScore" DOUBLE PRECISION,
    "clicheScore" DOUBLE PRECISION,
    "genreFitScore" DOUBLE PRECISION,
    "literaryHumanScore" DOUBLE PRECISION,
    "problemLabels" JSONB,
    "suggestedQuestions" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "literary_analysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fiction_analysis" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "sceneIndex" INTEGER,
    "povType" TEXT,
    "characterDesireScore" DOUBLE PRECISION,
    "conflictScore" DOUBLE PRECISION,
    "dialogueNaturalnessScore" DOUBLE PRECISION,
    "showDontTellScore" DOUBLE PRECISION,
    "povConsistencyScore" DOUBLE PRECISION,
    "sceneDensityScore" DOUBLE PRECISION,
    "tensionScore" DOUBLE PRECISION,
    "characterVoiceNotes" JSONB,
    "problems" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fiction_analysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "literary_rewrite_logs" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "originalText" TEXT NOT NULL,
    "rewrittenText" TEXT NOT NULL,
    "genre" TEXT NOT NULL,
    "appliedOperations" JSONB,
    "literaryHumanScore" DOUBLE PRECISION,
    "meaningPreservationScore" DOUBLE PRECISION,
    "emotionalPreservationScore" DOUBLE PRECISION,
    "clicheRisk" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "literary_rewrite_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_records" (
    "id" TEXT NOT NULL,
    "datasetVersion" TEXT NOT NULL,
    "documentGroup" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "targetTone" TEXT NOT NULL,
    "originalAiText" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'ko',
    "source" TEXT,
    "metadata" JSONB,
    "approvedForTraining" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dataset_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_chunks" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "chunkType" TEXT NOT NULL,
    "chunkText" TEXT NOT NULL,
    "embedding" JSONB,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_chunks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_labels" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "labelType" TEXT NOT NULL,
    "labelGroup" TEXT NOT NULL,
    "labelCode" TEXT NOT NULL,
    "labelText" TEXT,
    "severity" DOUBLE PRECISION,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_labels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_questions" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "inputType" TEXT NOT NULL,
    "questionText" TEXT NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT true,
    "questionOrder" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_user_answers" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "questionId" TEXT,
    "answerKey" TEXT,
    "answerText" TEXT NOT NULL,
    "answerJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_user_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_rewrites" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "rewriteType" TEXT NOT NULL,
    "rewrittenText" TEXT NOT NULL,
    "rewriteReason" TEXT,
    "appliedLabels" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_rewrites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_scores" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "genericnessScore" DOUBLE PRECISION,
    "abstractionScore" DOUBLE PRECISION,
    "specificityDeficitScore" DOUBLE PRECISION,
    "evidenceDeficitScore" DOUBLE PRECISION,
    "humanVoiceAbsenceScore" DOUBLE PRECISION,
    "aiPatternScore" DOUBLE PRECISION,
    "humanLanguageScore" DOUBLE PRECISION,
    "clarityScore" DOUBLE PRECISION,
    "specificTaskScore" DOUBLE PRECISION,
    "evidenceScore" DOUBLE PRECISION,
    "executionScore" DOUBLE PRECISION,
    "customerValueScore" DOUBLE PRECISION,
    "toneFitScore" DOUBLE PRECISION,
    "concisenessScore" DOUBLE PRECISION,
    "riskConditionScore" DOUBLE PRECISION,
    "officeHumanScore" DOUBLE PRECISION,
    "sceneScore" DOUBLE PRECISION,
    "sensoryScore" DOUBLE PRECISION,
    "emotionalTextureScore" DOUBLE PRECISION,
    "voiceIdentityScore" DOUBLE PRECISION,
    "characterActionScore" DOUBLE PRECISION,
    "conflictTensionScore" DOUBLE PRECISION,
    "rhythmScore" DOUBLE PRECISION,
    "imageMetaphorScore" DOUBLE PRECISION,
    "endingResonanceScore" DOUBLE PRECISION,
    "literaryHumanScore" DOUBLE PRECISION,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dataset_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_validations" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "meaningPreservationScore" DOUBLE PRECISION,
    "unsupportedFactAdded" BOOLEAN NOT NULL DEFAULT false,
    "overclaimAdded" BOOLEAN NOT NULL DEFAULT false,
    "userInputReflectionScore" DOUBLE PRECISION,
    "validationStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dataset_validations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_failure_cases" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "failureType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL DEFAULT 'medium',
    "badRewriteText" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_failure_cases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_splits" (
    "id" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,
    "split" TEXT NOT NULL,
    "reason" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_splits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_runs" (
    "id" TEXT NOT NULL,
    "documentId" TEXT,
    "sentenceId" TEXT,
    "modelName" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "inputContext" JSONB,
    "outputJson" JSONB,
    "latencyMs" INTEGER,
    "tokenUsage" JSONB,
    "status" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "model_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consensus_logs" (
    "id" TEXT NOT NULL,
    "sentenceId" TEXT NOT NULL,
    "chatgptResult" JSONB,
    "geminiResult" JSONB,
    "finalResult" JSONB,
    "conflictLevel" TEXT,
    "confidence" DOUBLE PRECISION,
    "finalAction" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consensus_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "documents_status_idx" ON "documents"("status");

-- CreateIndex
CREATE INDEX "documents_documentType_idx" ON "documents"("documentType");

-- CreateIndex
CREATE INDEX "documents_transformMode_idx" ON "documents"("transformMode");

-- CreateIndex
CREATE INDEX "sentences_documentId_idx" ON "sentences"("documentId");

-- CreateIndex
CREATE INDEX "sentences_status_idx" ON "sentences"("status");

-- CreateIndex
CREATE INDEX "sentences_aiPatternScore_idx" ON "sentences"("aiPatternScore");

-- CreateIndex
CREATE UNIQUE INDEX "sentence_scores_sentenceId_key" ON "sentence_scores"("sentenceId");

-- CreateIndex
CREATE INDEX "detected_patterns_sentenceId_idx" ON "detected_patterns"("sentenceId");

-- CreateIndex
CREATE INDEX "problem_types_sentenceId_idx" ON "problem_types"("sentenceId");

-- CreateIndex
CREATE INDEX "questions_sentenceId_idx" ON "questions"("sentenceId");

-- CreateIndex
CREATE INDEX "user_inputs_sentenceId_idx" ON "user_inputs"("sentenceId");

-- CreateIndex
CREATE INDEX "rewrite_logs_sentenceId_idx" ON "rewrite_logs"("sentenceId");

-- CreateIndex
CREATE UNIQUE INDEX "document_reports_documentId_key" ON "document_reports"("documentId");

-- CreateIndex
CREATE INDEX "literary_analysis_documentId_idx" ON "literary_analysis"("documentId");

-- CreateIndex
CREATE INDEX "literary_analysis_sentenceId_idx" ON "literary_analysis"("sentenceId");

-- CreateIndex
CREATE INDEX "fiction_analysis_documentId_idx" ON "fiction_analysis"("documentId");

-- CreateIndex
CREATE INDEX "literary_rewrite_logs_documentId_idx" ON "literary_rewrite_logs"("documentId");

-- CreateIndex
CREATE INDEX "dataset_records_datasetVersion_idx" ON "dataset_records"("datasetVersion");

-- CreateIndex
CREATE INDEX "dataset_records_documentGroup_idx" ON "dataset_records"("documentGroup");

-- CreateIndex
CREATE INDEX "dataset_records_documentType_idx" ON "dataset_records"("documentType");

-- CreateIndex
CREATE INDEX "dataset_records_approvedForTraining_idx" ON "dataset_records"("approvedForTraining");

-- CreateIndex
CREATE INDEX "dataset_chunks_recordId_idx" ON "dataset_chunks"("recordId");

-- CreateIndex
CREATE INDEX "dataset_chunks_chunkType_idx" ON "dataset_chunks"("chunkType");

-- CreateIndex
CREATE INDEX "dataset_labels_recordId_idx" ON "dataset_labels"("recordId");

-- CreateIndex
CREATE INDEX "dataset_labels_labelType_idx" ON "dataset_labels"("labelType");

-- CreateIndex
CREATE INDEX "dataset_labels_labelGroup_idx" ON "dataset_labels"("labelGroup");

-- CreateIndex
CREATE INDEX "dataset_labels_labelCode_idx" ON "dataset_labels"("labelCode");

-- CreateIndex
CREATE INDEX "dataset_questions_recordId_idx" ON "dataset_questions"("recordId");

-- CreateIndex
CREATE INDEX "dataset_questions_inputType_idx" ON "dataset_questions"("inputType");

-- CreateIndex
CREATE INDEX "dataset_user_answers_recordId_idx" ON "dataset_user_answers"("recordId");

-- CreateIndex
CREATE INDEX "dataset_user_answers_questionId_idx" ON "dataset_user_answers"("questionId");

-- CreateIndex
CREATE INDEX "dataset_user_answers_answerKey_idx" ON "dataset_user_answers"("answerKey");

-- CreateIndex
CREATE INDEX "dataset_rewrites_recordId_idx" ON "dataset_rewrites"("recordId");

-- CreateIndex
CREATE INDEX "dataset_rewrites_rewriteType_idx" ON "dataset_rewrites"("rewriteType");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_scores_recordId_key" ON "dataset_scores"("recordId");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_validations_recordId_key" ON "dataset_validations"("recordId");

-- CreateIndex
CREATE INDEX "dataset_validations_validationStatus_idx" ON "dataset_validations"("validationStatus");

-- CreateIndex
CREATE INDEX "dataset_failure_cases_recordId_idx" ON "dataset_failure_cases"("recordId");

-- CreateIndex
CREATE INDEX "dataset_failure_cases_failureType_idx" ON "dataset_failure_cases"("failureType");

-- CreateIndex
CREATE UNIQUE INDEX "dataset_splits_recordId_key" ON "dataset_splits"("recordId");

-- CreateIndex
CREATE INDEX "dataset_splits_split_idx" ON "dataset_splits"("split");

-- CreateIndex
CREATE INDEX "model_runs_documentId_idx" ON "model_runs"("documentId");

-- CreateIndex
CREATE INDEX "model_runs_sentenceId_idx" ON "model_runs"("sentenceId");

-- CreateIndex
CREATE INDEX "consensus_logs_sentenceId_idx" ON "consensus_logs"("sentenceId");

-- AddForeignKey
ALTER TABLE "sentences" ADD CONSTRAINT "sentences_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sentence_scores" ADD CONSTRAINT "sentence_scores_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "sentences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detected_patterns" ADD CONSTRAINT "detected_patterns_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "sentences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "problem_types" ADD CONSTRAINT "problem_types_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "sentences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "sentences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_inputs" ADD CONSTRAINT "user_inputs_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "sentences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_inputs" ADD CONSTRAINT "user_inputs_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "questions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rewrite_logs" ADD CONSTRAINT "rewrite_logs_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "sentences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_reports" ADD CONSTRAINT "document_reports_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "literary_analysis" ADD CONSTRAINT "literary_analysis_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "literary_analysis" ADD CONSTRAINT "literary_analysis_sentenceId_fkey" FOREIGN KEY ("sentenceId") REFERENCES "sentences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fiction_analysis" ADD CONSTRAINT "fiction_analysis_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "literary_rewrite_logs" ADD CONSTRAINT "literary_rewrite_logs_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_chunks" ADD CONSTRAINT "dataset_chunks_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_labels" ADD CONSTRAINT "dataset_labels_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_questions" ADD CONSTRAINT "dataset_questions_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_user_answers" ADD CONSTRAINT "dataset_user_answers_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_user_answers" ADD CONSTRAINT "dataset_user_answers_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "dataset_questions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_rewrites" ADD CONSTRAINT "dataset_rewrites_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_scores" ADD CONSTRAINT "dataset_scores_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_validations" ADD CONSTRAINT "dataset_validations_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_failure_cases" ADD CONSTRAINT "dataset_failure_cases_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dataset_splits" ADD CONSTRAINT "dataset_splits_recordId_fkey" FOREIGN KEY ("recordId") REFERENCES "dataset_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;
