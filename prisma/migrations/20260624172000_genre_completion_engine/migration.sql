CREATE TABLE IF NOT EXISTS "genre_format_profiles" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "genreKey" TEXT NOT NULL,
  "transformMode" TEXT NOT NULL,
  "formatName" TEXT NOT NULL,
  "purpose" TEXT NOT NULL,
  "requiredStructures" JSONB NOT NULL,
  "requiredTechniques" JSONB NOT NULL,
  "avoidRules" JSONB NOT NULL,
  "minLength" INTEGER,
  "maxLength" INTEGER,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS "genre_format_profiles_genre_transform_unique"
  ON "genre_format_profiles" ("genreKey", "transformMode");
CREATE INDEX IF NOT EXISTS "genre_format_profiles_genre_idx" ON "genre_format_profiles" ("genreKey");
CREATE INDEX IF NOT EXISTS "genre_format_profiles_transform_idx" ON "genre_format_profiles" ("transformMode");
CREATE INDEX IF NOT EXISTS "genre_format_profiles_active_idx" ON "genre_format_profiles" ("isActive");

CREATE TABLE IF NOT EXISTS "genre_completion_results" (
  "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "document_id" TEXT,
  "run_id" TEXT,
  "genre_key" TEXT NOT NULL,
  "transform_mode" TEXT NOT NULL,
  "source_text" TEXT NOT NULL,
  "final_text" TEXT NOT NULL,
  "completion_score" DOUBLE PRECISION NOT NULL,
  "gate_status" TEXT NOT NULL,
  "checklist_json" JSONB NOT NULL,
  "missing_requirements_json" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "genre_completion_results_document_idx" ON "genre_completion_results" ("document_id");
CREATE INDEX IF NOT EXISTS "genre_completion_results_run_idx" ON "genre_completion_results" ("run_id");
CREATE INDEX IF NOT EXISTS "genre_completion_results_genre_idx" ON "genre_completion_results" ("genre_key");
CREATE INDEX IF NOT EXISTS "genre_completion_results_gate_idx" ON "genre_completion_results" ("gate_status");

INSERT INTO "genre_format_profiles" (
  "genreKey", "transformMode", "formatName", "purpose",
  "requiredStructures", "requiredTechniques", "avoidRules", "minLength"
)
VALUES
  ('poetry', 'LITERARY', '시', '정서를 직접 설명하지 않고 이미지, 행갈이, 리듬, 여백으로 감각화한다.',
   '["핵심 이미지","행갈이","감각 묘사","정서의 지연","여운 있는 끝"]',
   '["낯설게 보기","구체 사물","소리 또는 촉감","침묵과 여백","반복 없는 이미지 전개"]',
   '["감정명사 반복","교훈형 결말","진부한 비유","설명문식 문장"]', 80),
  ('prose', 'LITERARY', '산문', '사건보다 관찰, 사유, 문장 호흡과 여백으로 정서를 만든다.',
   '["관찰 장면","사유의 이동","감각 디테일","문장 호흡 변화","여백 있는 마무리"]',
   '["작은 사물 관찰","생각의 굴절","직접 감정 절제","느린 리듬","열린 결말"]',
   '["사건 요약","과한 교훈","감정 직접 설명","광고문 같은 문장"]', 120),
  ('essay', 'LITERARY', '에세이', '개인 경험에서 생각이 바뀌는 흐름을 자연스럽게 드러낸다.',
   '["개인 장면","문제의식","생각의 변화","조심스러운 판단","담백한 결론"]',
   '["경험 기반 사유","구체 장면","과장 없는 고백","독자와의 거리 조절","자연스러운 전환"]',
   '["자기계발식 결론","일방적 주장","감상만 나열","근거 없는 단정"]', 180),
  ('fiction', 'LITERARY', '소설', '인물, 욕망, 갈등, 장면 전환을 통해 서사를 만든다.',
   '["인물","상황","욕망 또는 결핍","갈등","행동","장면적 결말"]',
   '["보여주기","대사 또는 몸짓","시점 일관성","갈등의 압력","장면 단위 전개"]',
   '["줄거리 설명만 나열","인물 없는 묘사","갈등 없는 감상","해설 과다"]', 250),
  ('memoir', 'LITERARY', '회고록', '과거의 감각과 현재의 판단이 함께 남는 기억의 문장을 만든다.',
   '["기억의 시간","구체 장소","당시 몸감각","현재의 해석","삶의 결 변화"]',
   '["시간의 왕복","사소한 물건","자기미화 절제","후회 또는 이해","현재 시선"]',
   '["연대기 요약","과도한 자기미화","교훈 강요","사실 없는 회상 추가"]', 220)
ON CONFLICT ("genreKey", "transformMode") DO UPDATE SET
  "formatName" = EXCLUDED."formatName",
  "purpose" = EXCLUDED."purpose",
  "requiredStructures" = EXCLUDED."requiredStructures",
  "requiredTechniques" = EXCLUDED."requiredTechniques",
  "avoidRules" = EXCLUDED."avoidRules",
  "minLength" = EXCLUDED."minLength",
  "updatedAt" = CURRENT_TIMESTAMP;
