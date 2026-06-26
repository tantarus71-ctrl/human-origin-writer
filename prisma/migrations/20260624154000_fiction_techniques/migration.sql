CREATE TABLE IF NOT EXISTS "fiction_techniques" (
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
  CONSTRAINT "fiction_techniques_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "fiction_techniques_key_key" ON "fiction_techniques"("key");
CREATE INDEX IF NOT EXISTS "fiction_techniques_category_idx" ON "fiction_techniques"("category");
CREATE INDEX IF NOT EXISTS "fiction_techniques_isActive_idx" ON "fiction_techniques"("isActive");

INSERT INTO "fiction_techniques" ("id", "key", "nameKo", "category", "description", "promptRule", "examples", "weight", "updatedAt")
VALUES
('fiction_five_part_structure', 'five_part_structure', '발단-전개-위기-절정-결말', 'STRUCTURE', '사건을 단순 설명이 아니라 장면의 진행 구조로 재배치한다.', '발단, 전개, 위기, 절정, 결말의 흐름을 갖추되 제목처럼 노출하지 말고 자연스러운 서사 문단으로 녹여라.', '["발단: 인물과 공간, 작은 균열", "전개: 욕망과 장애물", "결말: 변화의 흔적과 여운"]', 0.12, CURRENT_TIMESTAMP),
('fiction_character_desire', 'character_desire', '인물 욕망', 'CHARACTER', '주인공이 장면마다 원하는 것을 구체화한다.', '주인공이 무엇을 원하는지 행동으로 드러내라. 행복해지고 싶다 같은 추상 욕망 대신 지금 얻고 싶은 작은 목표를 둔다.', '["오늘만은 말을 끝까지 듣고 싶다", "문자를 지우기 전에 한 번 더 확인하고 싶다"]', 0.12, CURRENT_TIMESTAMP),
('fiction_obstacle_conflict', 'obstacle_conflict', '장애물과 갈등', 'CONFLICT', '욕망을 막는 사람, 상황, 기억, 자기모순을 배치한다.', '갈등은 설명하지 말고 대사, 침묵, 망설임, 물건의 위치로 보이게 하라.', '["문고리를 잡고도 열지 못한다", "말하려는 순간 휴대폰이 꺼진다"]', 0.12, CURRENT_TIMESTAMP),
('fiction_scene_density', 'scene_density', '장면화', 'SCENE', '요약문을 장소, 시간, 빛, 소리, 온도, 행동이 있는 장면으로 만든다.', '한 문단마다 장소, 시간, 사물, 행동 중 최소 두 가지를 포함해 장면 밀도를 높여라.', '["밤의 버스정류장", "식탁 위 식은 컵", "비에 젖은 현관"]', 0.12, CURRENT_TIMESTAMP),
('fiction_subtext_dialogue', 'subtext_dialogue', '대사와 서브텍스트', 'DIALOGUE', '대사는 정보 전달이 아니라 숨은 감정과 관계를 드러내야 한다.', '인물이 속마음을 그대로 말하지 않게 하라. 짧은 대사, 끊긴 대답, 회피가 관계를 보여주게 하라.', '["밥은 먹었어?", "그건 지금 말할 일이 아니야"]', 0.10, CURRENT_TIMESTAMP),
('fiction_show_dont_tell', 'show_dont_tell_fiction', 'Show Don''t Tell', 'STYLE', '감정 설명을 몸짓, 행동, 사물, 침묵으로 바꾼다.', '외롭다, 슬프다, 불안하다 같은 감정명사를 줄이고 손, 시선, 호흡, 물건을 통해 보여줘라.', '["컵 가장자리를 손톱으로 긁었다", "문자를 쓰고 지웠다"]', 0.10, CURRENT_TIMESTAMP),
('fiction_pov_consistency', 'pov_consistency', '시점 일관성', 'POV', '한 장면 안에서 시점이 흔들리지 않게 유지한다.', '기본은 3인칭 제한 시점으로 쓴다. 한 인물의 감각과 인지만 따라가고 다른 인물의 속마음은 추측하지 마라.', '["그는 그녀가 화났다고 생각했다", "그녀는 아무 말 없이 컵을 내려놓았다"]', 0.08, CURRENT_TIMESTAMP),
('fiction_object_symbol', 'object_symbol', '사물 상징', 'SYMBOL', '반복되는 사물이 관계와 감정을 대신 말하게 한다.', '컵, 문, 창문, 휴대폰, 우산 같은 사물을 감정의 매개로 사용하되 과하게 설명하지 마라.', '["식은 컵", "닫히지 않는 문", "꺼진 화면"]', 0.08, CURRENT_TIMESTAMP),
('fiction_narrative_tension', 'narrative_tension', '서사 긴장', 'TENSION', '독자가 다음 행동과 선택을 궁금해하게 만든다.', '장면 끝마다 작은 미해결 질문을 남겨라. 결말도 교훈보다 여운으로 닫아라.', '["그는 답장을 보내지 않았다", "문밖의 소리는 다시 들리지 않았다"]', 0.08, CURRENT_TIMESTAMP),
('fiction_ending_resonance', 'ending_resonance_fiction', '결말 여운', 'ENDING', '구원형 결말보다 변화의 흔적과 열린 질문을 남긴다.', '결말은 모든 문제를 해결하지 말고 인물이 이전과 달라진 작은 흔적 하나를 보여주며 끝내라.', '["그는 컵을 버리지 않았다", "문은 여전히 닫혀 있었지만 손은 더 이상 떨리지 않았다"]', 0.08, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO UPDATE SET
  "nameKo" = EXCLUDED."nameKo",
  "category" = EXCLUDED."category",
  "description" = EXCLUDED."description",
  "promptRule" = EXCLUDED."promptRule",
  "examples" = EXCLUDED."examples",
  "weight" = EXCLUDED."weight",
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP;
