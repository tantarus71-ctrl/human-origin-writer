CREATE TABLE IF NOT EXISTS "poetry_techniques" (
  "id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "nameKo" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "promptRule" TEXT NOT NULL,
  "examples" JSONB NOT NULL,
  "weight" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "poetry_techniques_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "poetry_techniques_key_key" ON "poetry_techniques"("key");
CREATE INDEX IF NOT EXISTS "poetry_techniques_category_idx" ON "poetry_techniques"("category");
CREATE INDEX IF NOT EXISTS "poetry_techniques_isActive_idx" ON "poetry_techniques"("isActive");

INSERT INTO "poetry_techniques" ("id", "key", "nameKo", "category", "description", "promptRule", "examples", "weight", "updatedAt")
VALUES
('poetry_show_dont_tell', 'show_dont_tell', '낯설게 보여주기', 'IMAGE', '감정명을 직접 쓰지 않고 사물, 장면, 행동이 감정을 말하게 한다.', '감정어를 직접 설명하지 말고 불 꺼진 창문, 빈 의자, 늦은 버스처럼 감정을 담은 사물과 장면으로 바꿔라.', '["외로움 -> 불 꺼진 창문", "그리움 -> 접힌 편지", "불안 -> 시계 초침 소리"]', 0.20, CURRENT_TIMESTAMP),
('poetry_image_conversion', 'image_conversion', '이미지화', 'IMAGE', '추상어를 시각적이고 만질 수 있는 이미지로 변환한다.', '추상적인 설명을 구체 이미지 1~3개로 압축하고 같은 이미지가 과하게 반복되지 않게 하라.', '["외로움 -> 빈 의자, 늦은 버스, 꺼진 창문", "상실 -> 비어 있는 우편함"]', 0.20, CURRENT_TIMESTAMP),
('poetry_sensory_layering', 'sensory_layering', '감각화', 'SENSORY', '시각, 청각, 촉각, 후각, 미각 중 최소 두 가지 감각을 자연스럽게 배치한다.', '감각을 나열하지 말고 장면 속에 숨겨 배치하라. 최소 두 가지 감각이 문장 안에서 작동해야 한다.', '["차가운 공기", "멀어지는 발소리", "미지근한 물", "마른 입술"]', 0.18, CURRENT_TIMESTAMP),
('poetry_line_break_rhythm', 'line_break_rhythm', '행갈이와 리듬', 'RHYTHM', '감정이 바뀌는 지점, 시선이 이동하는 지점에서 행을 나누어 호흡을 만든다.', '문장을 산문처럼 이어 쓰지 말고 시선, 침묵, 전환 지점에서 행을 나누어라.', '["아직 / 불빛은 꺼지지 않았다", "나는 한동안 / 같은 자리에 있었다"]', 0.12, CURRENT_TIMESTAMP),
('poetry_silence_omission', 'silence_and_omission', '여백과 생략', 'SILENCE', '모든 이유를 설명하지 않고 독자가 해석할 수 있는 빈칸을 남긴다.', '결론과 이유를 모두 말하지 말고 마지막 행에는 사운드와 여백을 남겨라.', '["그날 이후 / 컵은 식탁 끝에만 있었다", "휴대폰 화면은 / 다시 어두워졌다"]', 0.12, CURRENT_TIMESTAMP),
('poetry_fresh_metaphor', 'fresh_metaphor', '낡은 비유 제거', 'METAPHOR', '별처럼 빛난다, 마음은 바다 같다 같은 진부한 비유를 피한다.', '진부한 비유를 쓰지 말고 장면 안의 사물 관계에서 은유를 만들라.', '["침묵은 식탁 위에 남은 그림자", "창문은 대답하지 않는 얼굴"]', 0.10, CURRENT_TIMESTAMP),
('poetry_symbolic_object', 'symbolic_object', '상징물', 'SYMBOL', '작은 사물 하나가 전체 감정을 대신 말하게 한다.', '감정을 설명하는 대신 중심 사물 하나를 반복하되 1~2회만 조용히 되돌려라.', '["컵", "창문", "빈 의자", "꺼진 화면", "우편함"]', 0.08, CURRENT_TIMESTAMP),
('poetry_ending_resonance', 'ending_resonance', '마지막 행의 울림', 'ENDING', '마지막 행은 닫힌 결론보다 열린 잔향을 남긴다.', '마지막 행은 감정명을 말하지 말고 사물, 소리, 시선 중 하나로 끝내라.', '["불빛은 아직 / 꺼지지 않았다", "화면은 / 다시 어두워졌다"]', 0.05, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO UPDATE SET
  "nameKo" = EXCLUDED."nameKo",
  "category" = EXCLUDED."category",
  "description" = EXCLUDED."description",
  "promptRule" = EXCLUDED."promptRule",
  "examples" = EXCLUDED."examples",
  "weight" = EXCLUDED."weight",
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP;
