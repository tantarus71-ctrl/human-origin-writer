import "dotenv/config";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { inspectRecordEncoding, scoreText, stripBom } from "./mojibake-checker.mjs";

const DEFAULT_ZIP = "C:\\Users\\최요한\\Downloads\\human_origin_mvp_dataset_v1_4900_records.zip";
const IMPORT_FILES = [
  "ai_pattern_expression_dictionary_500.jsonl",
  "abstract_ending_connector_dictionary_300.jsonl",
  "ai_sentence_samples_1000.jsonl",
  "rewrite_pairs_1000.jsonl",
  "question_answer_rewrite_500.jsonl",
  "meaning_preservation_300.jsonl",
  "failure_transform_300.jsonl",
  "document_type_tone_samples_1000.jsonl",
];

function parseArgs(argv) {
  const args = {
    zip: DEFAULT_ZIP,
    version: "v1.0.0-mvp",
    dryRun: false,
    limit: null,
    attemptRepair: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--zip") args.zip = argv[++index];
    else if (arg === "--version") args.version = argv[++index];
    else if (arg === "--dry-run") args.dryRun = true;
    else if (arg === "--limit") args.limit = Number(argv[++index]);
    else if (arg === "--attempt-repair") args.attemptRepair = true;
  }

  return args;
}

function unzipDataset(zipPath, version) {
  const targetRoot = resolve("work", "datasets", version);
  if (existsSync(targetRoot)) rmSync(targetRoot, { recursive: true, force: true });
  mkdirSync(targetRoot, { recursive: true });
  execFileSync("tar", ["-xf", zipPath, "-C", targetRoot], { stdio: "pipe" });
  return join(targetRoot, "human_origin_mvp_dataset_v1");
}

function readJson(path) {
  return JSON.parse(stripBom(readFileSync(path, "utf8")));
}

function readJsonl(path, limit = null) {
  const lines = stripBom(readFileSync(path, "utf8"))
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
  const selected = limit ? lines.slice(0, limit) : lines;
  const records = [];
  const parseErrors = [];

  selected.forEach((line, index) => {
    try {
      records.push(JSON.parse(line));
    } catch (error) {
      parseErrors.push({
        line: index + 1,
        message: error instanceof Error ? error.message : String(error),
        raw: line.slice(0, 500),
      });
    }
  });

  return { records, totalLines: selected.length, parseErrors };
}

function inspectTextFile(path) {
  const text = stripBom(readFileSync(path, "utf8"));
  const result = scoreText(text);
  return {
    status: result.status,
    score: result.score,
    matchedMarkers: result.matchedMarkers,
  };
}

function documentGroup(record) {
  const mode = record.transform_mode ?? record.document_group ?? record.documentGroup;
  if (String(mode).toUpperCase() === "OFFICE") return "office";
  if (String(mode).toUpperCase() === "LITERARY") return "literary";
  return "core";
}

function cleanJson(value) {
  if (Array.isArray(value)) return value.map(cleanJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, cleanJson(item)]),
    );
  }
  return value;
}

function sourceText(record) {
  return record.original_ai_text
    ?? record.ai_text
    ?? record.ai_sentence
    ?? record.original_text
    ?? record.bad_ai_sentence
    ?? record.phrase
    ?? record.term
    ?? record.sentence
    ?? "";
}

function targetTone(record) {
  return record.target_tone ?? record.tone ?? "neutral";
}

function documentType(record) {
  return record.document_type ?? record.documentType ?? record.dataset_name ?? "general";
}

function scoreData(record) {
  const data = {
    genericnessScore: record.genericness_score,
    abstractionScore: record.abstraction_score,
    specificityDeficitScore: record.specificity_deficit_score,
    evidenceDeficitScore: record.evidence_deficit_score,
    humanVoiceAbsenceScore: record.human_voice_absence_score,
    aiPatternScore: record.ai_pattern_score ?? record.before_ai_pattern_score,
    humanLanguageScore: record.after_human_language_score,
    officeHumanScore: record.office_human_score,
    literaryHumanScore: record.literary_human_score,
    metadata: cleanJson({
      userInputReflectionScore: record.user_input_reflection_score,
      humanContributionScore: record.human_contribution_score,
      risk: record.risk,
    }),
  };
  const hasValue = Object.entries(data).some(([key, value]) => key !== "metadata" && value !== undefined && value !== null);
  return hasValue ? data : null;
}

function validationData(record) {
  if (
    record.meaning_preservation_score === undefined
    && record.is_valid === undefined
    && record.expected_action === undefined
  ) {
    return null;
  }

  return {
    meaningPreservationScore: record.meaning_preservation_score,
    unsupportedFactAdded: record.unsupported_fact_added ?? false,
    overclaimAdded: record.overclaim_added ?? false,
    userInputReflectionScore: record.user_input_reflection_score,
    validationStatus: record.expected_action ?? (record.is_valid === false ? "FAIL" : "PASS"),
    metadata: cleanJson({
      isValid: record.is_valid,
      failureTypes: record.failure_types,
    }),
  };
}

function labelsFor(record, sourceFile) {
  const labels = [];
  const add = (labelType, labelGroup, labelCode, severity) => {
    if (!labelCode) return;
    labels.push({ labelType, labelGroup, labelCode, severity });
  };

  for (const label of record.ai_pattern_labels ?? []) add("ai_pattern", "CORE_AI_PATTERN", label, null);
  for (const label of record.problem_types ?? []) add("problem_type", "CORE_AI_PATTERN", label, null);
  for (const label of record.failure_labels ?? []) add("failure_label", "CORE_AI_PATTERN", label, null);
  if (record.pattern_type) add("dictionary_pattern", "CORE_AI_PATTERN", record.pattern_type, record.severity);
  if (record.term_type) add("linguistic_pattern", "CORE_AI_PATTERN", record.term_type, record.risk);
  if (record.dataset_name && labels.length === 0) add("dataset_name", "CORE_AI_PATTERN", record.dataset_name, null);

  return labels.map((label) => ({
    ...label,
    metadata: { sourceFile },
  }));
}

function questionsFor(record) {
  return (record.generated_questions ?? record.required_questions ?? []).map((question, index) => ({
    inputType: question.input_type ?? question.inputType ?? "AUTHOR_OPINION",
    questionText: question.question ?? question.question_text ?? question.questionText ?? String(question),
    questionOrder: index,
    isRequired: true,
  }));
}

function answersFor(record) {
  if (Array.isArray(record.user_answers)) {
    return record.user_answers.map((answer, index) => ({
      questionOrder: index,
      answerKey: answer.input_type ?? answer.key,
      answerText: answer.answer ?? answer.answer_text ?? String(answer),
      answerJson: answer,
    }));
  }

  if (record.user_answer) {
    return [{
      answerKey: "user_answer",
      answerText: typeof record.user_answer === "string" ? record.user_answer : JSON.stringify(record.user_answer),
      answerJson: typeof record.user_answer === "object" ? record.user_answer : undefined,
    }];
  }

  return [];
}

function rewritesFor(record) {
  const rewrites = [];
  const rewriteType = String(record.transform_mode ?? documentGroup(record)).toUpperCase() === "LITERARY" ? "LITERARY" : "OFFICE";
  const add = (type, text, reason) => {
    if (!text) return;
    rewrites.push({
      rewriteType: type,
      rewrittenText: text,
      rewriteReason: reason,
      appliedLabels: record.rewrite_operations ?? record.tone_rules ?? undefined,
    });
  };

  add(rewriteType, record.human_rewrite, "human rewrite");
  add(rewriteType, record.final_rewrite, "question answer rewrite");
  add(rewriteType, record.rewritten_text, "meaning preservation rewrite");
  add(rewriteType, record.good_human_sentence, "tone sample");
  add("VALIDATED", record.corrected_rewrite, "corrected failure rewrite");
  add("FAILURE", record.bad_rewrite, "failure example");
  return rewrites;
}

function failureCasesFor(record) {
  const failureLabels = record.failure_labels ?? record.failure_types ?? [];
  if (!failureLabels.length && !record.bad_rewrite) return [];
  return failureLabels.length
    ? failureLabels.map((label) => ({
      failureType: label,
      description: `Failure label from MVP dataset: ${label}`,
      riskLevel: "medium",
      badRewriteText: record.bad_rewrite,
      metadata: cleanJson({ correctedRewrite: record.corrected_rewrite }),
    }))
    : [{
      failureType: "BAD_REWRITE",
      description: "Bad rewrite sample from MVP dataset",
      riskLevel: "medium",
      badRewriteText: record.bad_rewrite,
    }];
}

function datasetCreateData(record, sourceFile, version) {
  const id = record.id;
  const text = sourceText(record);
  const scores = scoreData(record);
  const validation = validationData(record);
  const group = documentGroup(record);
  const type = documentType(record);

  return {
    id,
    datasetVersion: version,
    documentGroup: group,
    documentType: type,
    targetTone: targetTone(record),
    originalAiText: text || `${sourceFile}:${id}`,
    language: "ko",
    source: sourceFile,
    approvedForTraining: record.approved_for_training ?? false,
    metadata: cleanJson({
      sourceFile,
      sourceDataset: record.source_dataset,
      datasetName: record.dataset_name,
      transformMode: record.transform_mode,
      documentTypeKo: record.document_type_ko,
      raw: record,
    }),
    split: { create: { split: "train", reason: "mvp dataset import", metadata: cleanJson({ sourceFile }) } },
    chunks: { create: [{ chunkType: "source", chunkText: text || JSON.stringify(record), metadata: cleanJson({ sourceFile }) }] },
    labels: labelsFor(record, sourceFile).length ? { create: labelsFor(record, sourceFile) } : undefined,
    questions: questionsFor(record).length ? { create: questionsFor(record) } : undefined,
    rewrites: rewritesFor(record).length ? { create: rewritesFor(record) } : undefined,
    scores: scores ? { create: scores } : undefined,
    validation: validation ? { create: validation } : undefined,
    failureCases: failureCasesFor(record).length ? { create: failureCasesFor(record) } : undefined,
  };
}

async function createAnswers(prisma, recordId, record) {
  const answers = answersFor(record);
  if (!answers.length) return;
  const questions = await prisma.datasetQuestion.findMany({
    where: { recordId },
    orderBy: { questionOrder: "asc" },
  });
  await prisma.datasetUserAnswer.createMany({
    data: answers.map((answer) => ({
      recordId,
      questionId: answer.questionOrder === undefined ? undefined : questions[answer.questionOrder]?.id,
      answerKey: answer.answerKey,
      answerText: answer.answerText,
      answerJson: answer.answerJson,
    })),
  });
}

async function upsertPatternRule(prisma, record, sourceFile) {
  if (record.pattern_type && record.phrase) {
    const label = await prisma.aiPatternLabel.findUnique({ where: { labelCode: record.pattern_type } });
    if (label) {
      const existing = await prisma.aiPatternRule.findFirst({
        where: { labelCode: record.pattern_type, patternText: record.phrase },
      });
      if (!existing) {
        await prisma.aiPatternRule.create({
          data: {
            labelCode: record.pattern_type,
            ruleType: "PHRASE",
            patternText: record.phrase,
            severity: record.severity ?? 0.5,
            matchMethod: "contains",
            humanizeHint: record.humanize_hint,
            exampleBad: sourceFile,
          },
        });
      }
    }
  }
}

async function importRecord(prisma, record, sourceFile, version, existingIds = null) {
  if (existingIds?.has(record.id)) return "skipped";
  if (!existingIds) {
    const existing = await prisma.datasetRecord.findUnique({ where: { id: record.id } });
    if (existing) return "skipped";
  }
  await prisma.datasetRecord.create({ data: datasetCreateData(record, sourceFile, version) });
  await createAnswers(prisma, record.id, record);
  await upsertPatternRule(prisma, record, sourceFile);
  existingIds?.add(record.id);
  return "imported";
}

async function writeImportError(prisma, batchId, sourceFile, record, type, message, diagnostics) {
  await prisma.datasetImportError.create({
    data: {
      batchId,
      sourceFile,
      sourceRecordId: record?.id,
      errorType: type,
      errorMessage: message,
      rawRecord: record ?? {},
      diagnostics: diagnostics ?? {},
    },
  });
}

function emptyFileSummary(file) {
  return { file, total: 0, ok: 0, suspect: 0, corrupted: 0, parseError: 0, imported: 0, skipped: 0, failed: 0 };
}

async function loadExistingRecordIds(prisma, records) {
  const ids = records.map((record) => record.id).filter(Boolean);
  const existingIds = new Set();
  const batchSize = 1000;

  for (let index = 0; index < ids.length; index += batchSize) {
    const batch = ids.slice(index, index + batchSize);
    const existing = await prisma.datasetRecord.findMany({
      where: { id: { in: batch } },
      select: { id: true },
    });
    for (const item of existing) existingIds.add(item.id);
  }

  return existingIds;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const zipPath = resolve(args.zip);
  const datasetDir = unzipDataset(zipPath, args.version);
  const manifestPath = join(datasetDir, "manifest.json");
  const manifest = readJson(manifestPath);
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = args.dryRun ? null : new PrismaClient({ adapter });
  const summaries = [];
  const suspicious = [];
  let batch = null;

  if (!args.dryRun) {
    batch = await prisma.datasetImportBatch.create({
      data: {
        datasetVersion: args.version,
        sourceZipPath: zipPath,
        manifestJson: manifest,
        totalExpected: manifest.total_records ?? 0,
        status: "RUNNING",
      },
    });
  }

  const manifestInspection = inspectRecordEncoding(manifest);
  if (manifestInspection.status !== "OK") {
    suspicious.push({ sourceFile: "manifest.json", sourceRecordId: "manifest", diagnostics: manifestInspection });
  }

  for (const entry of IMPORT_FILES) {
    const path = join(datasetDir, entry);
    const summary = emptyFileSummary(entry);
    const { records, parseErrors } = readJsonl(path, args.limit);
    summary.total = records.length;
    summary.parseError = parseErrors.length;

    if (!args.dryRun) {
      console.log(`[dataset:import] ${entry} start (${records.length} records)`);
    }

    const existingIds = !args.dryRun ? await loadExistingRecordIds(prisma, records) : null;
    if (!args.dryRun && existingIds.size) {
      console.log(`[dataset:import] ${entry} found ${existingIds.size} existing records; duplicate checks will be local`);
    }

    if (!args.dryRun && parseErrors.length) {
      for (const error of parseErrors) {
        await writeImportError(prisma, batch.id, entry, { line: error.line, raw: error.raw }, "PARSE_ERROR", error.message, error);
      }
    }

    for (let recordIndex = 0; recordIndex < records.length; recordIndex += 1) {
      const record = records[recordIndex];
      const diagnostics = inspectRecordEncoding(record);
      if (diagnostics.status === "OK") {
        summary.ok += 1;
        if (!args.dryRun) {
          try {
            const status = await importRecord(prisma, record, entry, args.version, existingIds);
            summary[status] += 1;
          } catch (error) {
            summary.failed += 1;
            await writeImportError(
              prisma,
              batch.id,
              entry,
              record,
              "IMPORT_ERROR",
              error instanceof Error ? error.message : String(error),
              diagnostics,
            );
          }
        }
      } else {
        summary[diagnostics.status === "CORRUPTED" ? "corrupted" : "suspect"] += 1;
        suspicious.push({ sourceFile: entry, sourceRecordId: record.id, diagnostics });
        if (!args.dryRun) {
          await writeImportError(
            prisma,
            batch.id,
            entry,
            record,
            diagnostics.status === "CORRUPTED" ? "ENCODING_CORRUPTED" : "ENCODING_SUSPECT",
            `한글 깨짐 ${diagnostics.status} 판정`,
            diagnostics,
          );
        }
      }

      if (!args.dryRun && ((recordIndex + 1) % 100 === 0 || recordIndex + 1 === records.length)) {
        console.log(
          `[dataset:import] ${entry} ${recordIndex + 1}/${records.length} ` +
          `(imported=${summary.imported}, skipped=${summary.skipped}, failed=${summary.failed}, suspect=${summary.suspect}, corrupted=${summary.corrupted})`,
        );
      }
    }

    summaries.push(summary);
  }

  const combined = readJsonl(join(datasetDir, "human_origin_mvp_combined_4900.jsonl"), args.limit);
  const csvFiles = IMPORT_FILES.map((file) => file.replace(".jsonl", ".csv"));
  const csvInspections = csvFiles.map((file) => ({ file, ...inspectTextFile(join(datasetDir, file)) }));
  const totals = summaries.reduce((acc, item) => {
    for (const key of ["total", "ok", "suspect", "corrupted", "parseError", "imported", "skipped", "failed"]) {
      acc[key] += item[key];
    }
    return acc;
  }, { total: 0, ok: 0, suspect: 0, corrupted: 0, parseError: 0, imported: 0, skipped: 0, failed: 0 });

  if (!args.dryRun) {
    await prisma.datasetImportBatch.update({
      where: { id: batch.id },
      data: {
        totalImported: totals.imported,
        totalSkipped: totals.skipped,
        totalFailed: totals.failed + totals.suspect + totals.corrupted + totals.parseError,
        status: totals.failed || totals.parseError ? "COMPLETED_WITH_ERRORS" : "COMPLETED",
        finishedAt: new Date(),
      },
    });
    await prisma.$disconnect();
  }

  const report = {
    mode: args.dryRun ? "dry-run" : "import",
    extractedTo: datasetDir,
    batchId: batch?.id ?? null,
    manifestTotal: manifest.total_records,
    combinedTotal: combined.totalLines,
    files: summaries,
    totals,
    csvInspections,
    suspiciousTop20: suspicious
      .sort((a, b) => b.diagnostics.maxFieldScore - a.diagnostics.maxFieldScore)
      .slice(0, 20),
  };

  console.log(JSON.stringify(report, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
