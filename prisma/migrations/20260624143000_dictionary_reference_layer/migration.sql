CREATE TABLE IF NOT EXISTS "dictionary_entries" (
  "id" TEXT NOT NULL,
  "word" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "pos" TEXT,
  "definition" TEXT,
  "example" TEXT,
  "difficultyLevel" TEXT,
  "isStandard" BOOLEAN,
  "rawResponse" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "dictionary_entries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "dictionary_entries_word_source_key" ON "dictionary_entries"("word", "source");
CREATE INDEX IF NOT EXISTS "dictionary_entries_word_idx" ON "dictionary_entries"("word");
CREATE INDEX IF NOT EXISTS "dictionary_entries_source_idx" ON "dictionary_entries"("source");

CREATE TABLE IF NOT EXISTS "dictionary_cache" (
  "id" TEXT NOT NULL,
  "query" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "response" JSONB NOT NULL,
  "cacheKey" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "dictionary_cache_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "dictionary_cache_cacheKey_key" ON "dictionary_cache"("cacheKey");
CREATE INDEX IF NOT EXISTS "dictionary_cache_query_idx" ON "dictionary_cache"("query");
CREATE INDEX IF NOT EXISTS "dictionary_cache_source_idx" ON "dictionary_cache"("source");
CREATE INDEX IF NOT EXISTS "dictionary_cache_expiresAt_idx" ON "dictionary_cache"("expiresAt");

CREATE TABLE IF NOT EXISTS "human_origin_lexicon" (
  "id" TEXT NOT NULL,
  "word" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "aiPatternType" TEXT,
  "humanizeStrategy" TEXT NOT NULL,
  "officeReplacements" JSONB NOT NULL,
  "literaryReplacements" JSONB NOT NULL,
  "riskScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "human_origin_lexicon_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "human_origin_lexicon_word_key" ON "human_origin_lexicon"("word");
CREATE INDEX IF NOT EXISTS "human_origin_lexicon_category_idx" ON "human_origin_lexicon"("category");
CREATE INDEX IF NOT EXISTS "human_origin_lexicon_aiPatternType_idx" ON "human_origin_lexicon"("aiPatternType");
CREATE INDEX IF NOT EXISTS "human_origin_lexicon_riskScore_idx" ON "human_origin_lexicon"("riskScore");

CREATE TABLE IF NOT EXISTS "sentence_dictionary_references" (
  "id" TEXT NOT NULL,
  "sentenceId" TEXT,
  "documentId" TEXT,
  "sourceText" TEXT NOT NULL,
  "transformMode" TEXT NOT NULL,
  "tokens" JSONB NOT NULL,
  "detectedWords" JSONB NOT NULL,
  "replacementHints" JSONB NOT NULL,
  "riskSummary" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "sentence_dictionary_references_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "sentence_dictionary_references_sentenceId_idx" ON "sentence_dictionary_references"("sentenceId");
CREATE INDEX IF NOT EXISTS "sentence_dictionary_references_documentId_idx" ON "sentence_dictionary_references"("documentId");
CREATE INDEX IF NOT EXISTS "sentence_dictionary_references_transformMode_idx" ON "sentence_dictionary_references"("transformMode");
