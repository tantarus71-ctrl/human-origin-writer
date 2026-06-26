-- CreateTable
CREATE TABLE "dataset_import_batches" (
    "id" TEXT NOT NULL,
    "datasetVersion" TEXT NOT NULL,
    "sourceZipPath" TEXT NOT NULL,
    "manifestJson" JSONB,
    "totalExpected" INTEGER NOT NULL DEFAULT 0,
    "totalImported" INTEGER NOT NULL DEFAULT 0,
    "totalSkipped" INTEGER NOT NULL DEFAULT 0,
    "totalFailed" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'RUNNING',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "dataset_import_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dataset_import_errors" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "sourceFile" TEXT NOT NULL,
    "sourceRecordId" TEXT,
    "errorType" TEXT NOT NULL,
    "errorMessage" TEXT NOT NULL,
    "rawRecord" JSONB,
    "diagnostics" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dataset_import_errors_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "dataset_import_batches_datasetVersion_idx" ON "dataset_import_batches"("datasetVersion");

-- CreateIndex
CREATE INDEX "dataset_import_batches_status_idx" ON "dataset_import_batches"("status");

-- CreateIndex
CREATE INDEX "dataset_import_errors_batchId_idx" ON "dataset_import_errors"("batchId");

-- CreateIndex
CREATE INDEX "dataset_import_errors_sourceFile_idx" ON "dataset_import_errors"("sourceFile");

-- CreateIndex
CREATE INDEX "dataset_import_errors_errorType_idx" ON "dataset_import_errors"("errorType");

-- AddForeignKey
ALTER TABLE "dataset_import_errors" ADD CONSTRAINT "dataset_import_errors_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "dataset_import_batches"("id") ON DELETE CASCADE ON UPDATE CASCADE;
