CREATE TABLE IF NOT EXISTS "genre_techniques" (
  "id" TEXT NOT NULL,
  "genre_key" TEXT NOT NULL,
  "transform_mode" TEXT NOT NULL,
  "technique_key" TEXT NOT NULL,
  "name_ko" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "prompt_rule" TEXT NOT NULL,
  "examples" JSONB NOT NULL,
  "avoid_rules" JSONB,
  "score_weights" JSONB,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "genre_techniques_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "genre_techniques_genre_key_technique_key_key" ON "genre_techniques"("genre_key", "technique_key");
CREATE INDEX IF NOT EXISTS "genre_techniques_genre_key_idx" ON "genre_techniques"("genre_key");
CREATE INDEX IF NOT EXISTS "genre_techniques_transform_mode_idx" ON "genre_techniques"("transform_mode");
CREATE INDEX IF NOT EXISTS "genre_techniques_category_idx" ON "genre_techniques"("category");
CREATE INDEX IF NOT EXISTS "genre_techniques_is_active_idx" ON "genre_techniques"("is_active");

INSERT INTO "genre_techniques" ("id", "genre_key", "transform_mode", "technique_key", "name_ko", "category", "description", "prompt_rule", "examples", "avoid_rules", "score_weights")
VALUES
('genre_essay_core', 'essay', 'LITERARY', 'essay_core', '개인 경험과 생각의 변화', 'STRUCTURE', '일반론을 개인 경험, 자기고백, 시간의 거리, 생각의 변화, 독자 공감으로 바꾼다.', '주장부터 말하지 말고 작은 장면이나 물건에서 시작한다. 그때의 감정과 지금의 해석을 분리하고, 생각이 어떻게 바뀌었는지 보여준 뒤 독자가 자기 경험을 떠올릴 수 있는 여운으로 끝낸다.', '["닫지 못한 노트북","보내지 못한 메일","그때는 몰랐지만 지금은 다르게 보이는 일","독자에게 남는 조용한 문장"]', '["교훈형 결말","과장된 자기 확신","경험 없는 주장","독자를 가르치는 문장"]', '{"personalExperience":0.18,"scene":0.14,"selfDisclosure":0.14,"thoughtShift":0.16,"readerResonance":0.12,"clicheAvoidance":0.1,"rhythm":0.08,"endingResonance":0.08}'),
('genre_prose_core', 'prose', 'LITERARY', 'prose_core', '관찰과 사유의 산문', 'STYLE', '사건보다 시선, 줄거리보다 사유, 설명보다 장면, 결론보다 여운을 우선한다.', '첫 문장은 가능하면 작은 장면이나 사물에서 시작하고, 감각 1~2개를 넣은 뒤 기억이나 생각으로 천천히 이동한다. 결론을 닫지 말고 사물, 침묵, 질문, 여백으로 끝낸다.', '["식탁 위 식은 컵","창문에 남은 빛","버리지 못한 물건","생각이 천천히 번지는 문장"]', '["감정명사 반복","교훈형 결말","지나치게 예쁜 문장","모든 의미를 설명하는 문장"]', '{"scene":0.18,"sensory":0.14,"reflectionDepth":0.16,"emotionalSubtext":0.14,"rhythm":0.12,"silenceSpace":0.1,"clicheAvoidance":0.08,"endingResonance":0.08}'),
('genre_memoir_core', 'memoir', 'LITERARY', 'memoir_core', '기억 장면과 삶의 결', 'MEMORY', '인생 요약을 구체 기억, 시대감, 관계의 흔적, 과거와 현재의 거리감으로 바꾼다.', '인생 전체를 설명하지 말고 한 시기와 한 장면에서 시작한다. 그때의 나와 지금의 나를 분리하고, 관계의 행동과 남은 물건을 통해 상처, 후회, 전환점, 삶의 결을 보여준다.', '["문간에 걸린 작업복","오래된 사진","그때는 몰랐지만 지금은 보이는 말","아직 버리지 못한 물건"]', '["성공담 요약","과도한 자기미화","교훈형 인생 결론","모든 기억을 확정적으로 말하기"]', '{"memoryScene":0.18,"pastPresentDistance":0.16,"specificity":0.14,"relationshipTrace":0.12,"vulnerability":0.12,"reflectionDepth":0.12,"clicheAvoidance":0.08,"endingResonance":0.08}'),
('genre_review_core', 'review', 'LITERARY', 'review_core', '감상과 근거 분리', 'EVIDENCE', '좋다/나쁘다를 구체 요소와 경험으로 설명한다.', '감상과 근거를 분리하고 작품, 제품, 장소의 구체 요소가 어떤 경험을 만들었는지 쓴다.', '["좋았던 이유","불편했던 지점","다시 선택할 조건"]', '["막연한 칭찬","근거 없는 혹평"]', '{"evidence":0.4,"balance":0.3,"specificity":0.3}'),
('genre_self_intro_core', 'self_intro', 'LITERARY', 'self_intro_core', '사례 기반 자기소개', 'EXPERIENCE', '성격 주장을 경험, 선택, 행동, 결과로 보여준다.', '추상 역량을 구체 사례로 바꾸고 과장된 자기PR 문장을 줄인다.', '["문제 상황","내가 선택한 행동","그 후 달라진 점"]', '["성실합니다 같은 단정","검증 불가능한 장점 나열"]', '{"evidence":0.4,"agency":0.35,"tone":0.25}'),
('genre_brand_story_core', 'brand_story', 'LITERARY', 'brand_story_core', '고객 장면 중심 브랜드 스토리', 'BRAND', '브랜드 가치보다 고객의 문제와 변화 장면을 먼저 보여준다.', '철학은 짧게, 사용자가 느낄 변화는 구체적으로 쓰고 슬로건식 문장을 피한다.', '["고객이 겪는 불편","제품이 줄이는 마찰","남는 감각"]', '["거창한 슬로건","근거 없는 최고 표현"]', '{"customerValue":0.4,"clarity":0.3,"tone":0.3}'),
('genre_emotional_blog_core', 'emotional_blog', 'LITERARY', 'emotional_blog_core', '일상 감정 블로그', 'VOICE', '친근하지만 과장되지 않은 일상 감정 흐름을 만든다.', '일상 장면, 작은 관찰, 개인적 감정을 자연스럽게 연결하고 감탄사와 클리셰를 줄인다.', '["퇴근길의 작은 장면","문득 든 생각","조용한 마무리"]', '["과한 감탄사","상투적 위로"]', '{"naturalness":0.4,"scene":0.3,"voice":0.3}'),
('genre_speech_core', 'speech', 'LITERARY', 'speech_core', '말하기 리듬', 'ORALITY', '청중에게 들리는 리듬과 메시지를 만든다.', '문장은 말하기 좋게 짧고 선명하게 구성하며 반복 구조와 점층을 절제해 사용한다.', '["짧은 핵심 문장","반복되는 메시지","청중을 향한 전환"]', '["긴 문어체 문장","과장된 선동"]', '{"clarity":0.35,"rhythm":0.35,"audienceFit":0.3}'),
('genre_narration_core', 'narration', 'LITERARY', 'narration_core', '내레이션 호흡', 'ORALITY', '들었을 때 자연스러운 장면 전환과 정보 전달을 만든다.', '장면 전환과 정보 전달을 부드럽게 연결하고 지나친 문어체를 피한다.', '["화면 전환 문장","상황을 여는 문장","정보를 짧게 잇는 문장"]', '["낭독하기 어려운 긴 문장","설명 과밀"]', '{"flow":0.4,"clarity":0.3,"rhythm":0.3}'),
('genre_diary_core', 'diary', 'LITERARY', 'diary_core', '미완의 하루 기록', 'VOICE', '완결된 주장보다 하루의 감각과 미완의 생각을 살린다.', '사소한 디테일, 망설임, 자기 대화를 포함하고 교훈형 결말을 피한다.', '["오늘의 작은 장면","말하지 못한 생각","덜 닫힌 마무리"]', '["정리된 주장문","교훈형 결론"]', '{"voice":0.4,"detail":0.3,"openness":0.3}'),
('genre_monologue_core', 'monologue', 'LITERARY', 'monologue_core', '내면 독백', 'INTERIORITY', '한 인물의 내면 흐름, 망설임, 반복, 숨은 감정을 유지한다.', '논리적 설명보다 연상과 망설임을 살리되 독백이 정리된 설명문처럼 보이지 않게 한다.', '["끊기는 생각","되돌아오는 질문","말하지 못한 문장"]', '["논문처럼 정리된 독백","감정명사 나열"]', '{"interiority":0.45,"rhythm":0.3,"subtext":0.25}'),
('genre_business_report_core', 'business_report', 'OFFICE', 'business_report_core', '보고서 구조화', 'BUSINESS_STRUCTURE', '배경, 현황, 문제, 원인, 개선안, 기대효과로 정리한다.', '배경, 현황, 문제, 원인, 개선안, 기대효과가 드러나게 쓰고 추상어는 업무 결과로 바꾼다.', '["현황","문제 원인","개선안","기대효과"]', '["근거 없는 효과","일반론"]', '{"clarity":0.35,"evidence":0.35,"execution":0.3}'),
('genre_proposal_core', 'proposal', 'OFFICE', 'proposal_core', '제안 설득 구조', 'PERSUASION', '상대 문제, 제안 내용, 실행 방식, 기대효과, 조건을 명확히 한다.', '상대가 겪는 문제를 먼저 좁히고 제안, 실행 방식, 기대효과, 조건을 순서대로 제시한다.', '["상대 문제","제안 내용","실행 조건"]', '["과장된 약속","실행 없는 주장"]', '{"customerValue":0.4,"feasibility":0.3,"clarity":0.3}'),
('genre_email_core', 'email', 'OFFICE', 'email_core', '업무 이메일', 'COMMUNICATION', '목적, 요청 사항, 마감, 다음 행동을 분명히 한다.', '목적을 첫 문장에 두고 요청 사항과 마감, 다음 행동을 한눈에 보이게 쓴다.', '["문의 목적","요청 사항","회신 기한"]', '["돌려 말하기","모호한 요청"]', '{"clarity":0.45,"actionability":0.35,"tone":0.2}'),
('genre_meeting_minutes_core', 'meeting_minutes', 'OFFICE', 'meeting_minutes_core', '회의록 정리', 'RECORD', '논의 내용, 결정 사항, 담당자, 기한, 후속 작업을 분리한다.', '논의와 결정을 섞지 말고 담당자, 기한, 후속 작업이 보이게 정리한다.', '["논의 내용","결정 사항","후속 작업"]', '["발언 요약만 나열","담당자 누락"]', '{"traceability":0.4,"actionability":0.35,"clarity":0.25}'),
('genre_official_notice_core', 'official_notice', 'OFFICE', 'official_notice_core', '공문/공지 정확성', 'FORMAL', '대상, 근거, 시행일, 요청 사항을 정확하게 쓴다.', '대상, 근거, 시행일, 요청 사항을 분리하고 불필요한 감정 표현을 줄인다.', '["대상","시행일","요청 사항"]', '["모호한 시행 조건","불필요한 수식"]', '{"precision":0.45,"formality":0.3,"clarity":0.25}'),
('genre_plan_core', 'plan', 'OFFICE', 'plan_core', '기획서 실행 구조', 'PLANNING', '목표와 범위를 먼저 고정하고 일정, 담당, 산출물, 리스크가 실행 가능하게 보이게 한다.', '목표와 범위를 먼저 고정하고 일정, 담당, 산출물, 리스크가 실행 가능하게 보이게 한다.', '["목표","범위","일정","리스크"]', '["아이디어 나열","담당/기한 누락"]', '{"feasibility":0.4,"structure":0.3,"risk":0.3}'),
('genre_business_plan_core', 'business_plan', 'OFFICE', 'business_plan_core', '사업계획 구조', 'BUSINESS_MODEL', '시장, 문제, 솔루션, 수익 구조, 실행 계획을 구체화한다.', '시장과 문제를 좁히고 솔루션, 수익 구조, 실행 계획을 검증 가능한 문장으로 쓴다.', '["시장 문제","솔루션","수익 구조"]', '["시장 과장","근거 없는 성장 표현"]', '{"marketFit":0.35,"feasibility":0.35,"evidence":0.3}'),
('genre_rfp_core', 'rfp', 'OFFICE', 'rfp_core', 'RFP 요구 명확화', 'REQUIREMENT', '요구사항, 평가 기준, 제출 형식, 일정, 제약 조건을 명확히 한다.', '요구사항과 평가 기준을 분리하고 제출 형식, 일정, 제약 조건을 누락하지 않는다.', '["요구사항","평가 기준","제출 형식"]', '["해석 여지가 큰 표현","제약 조건 누락"]', '{"precision":0.45,"completeness":0.35,"fairness":0.2}'),
('genre_customer_response_core', 'customer_response', 'OFFICE', 'customer_response_core', '고객 응대', 'CUSTOMER', '고객 상황 인정, 원인 설명, 조치, 후속 안내 순서로 쓴다.', '고객의 상황을 먼저 인정하고 원인, 조치, 후속 안내를 책임 있게 쓴다.', '["상황 인정","조치 내용","후속 안내"]', '["책임 회피","막연한 양해 요청"]', '{"empathy":0.35,"clarity":0.35,"actionability":0.3}'),
('genre_press_release_core', 'press_release', 'OFFICE', 'press_release_core', '보도자료', 'NEWS', '핵심 뉴스, 배경, 인용, 의미, 문의 정보를 구조화한다.', '첫 문장에 뉴스 가치를 넣고 배경, 인용, 의미, 문의 정보를 과장 없이 정리한다.', '["핵심 뉴스","배경","의미"]', '["광고문 같은 표현","근거 없는 최고 표현"]', '{"newsValue":0.35,"credibility":0.35,"clarity":0.3}'),
('genre_hr_document_core', 'hr_document', 'OFFICE', 'hr_document_core', 'HR 기준 문서', 'POLICY', '기준, 절차, 대상, 예외, 문의 경로를 분명히 한다.', '기준과 절차를 분리하고 대상, 예외, 문의 경로를 빠뜨리지 않는다.', '["적용 대상","절차","예외"]', '["해석이 갈리는 기준","문의 경로 누락"]', '{"fairness":0.35,"precision":0.35,"clarity":0.3}'),
('genre_sales_script_core', 'sales_script', 'OFFICE', 'sales_script_core', '영업 스크립트', 'SALES', '고객 문제, 질문, 제안, 반박 대응, 다음 행동을 포함한다.', '고객 문제를 확인하는 질문을 먼저 두고 제안, 반박 대응, 다음 행동으로 이어간다.', '["확인 질문","제안 문장","다음 행동"]', '["일방적 설득","과장된 효과"]', '{"customerFit":0.4,"persuasion":0.3,"nextStep":0.3}'),
('genre_ir_document_core', 'ir_document', 'OFFICE', 'ir_document_core', 'IR 균형 문서', 'INVESTOR', '사업 현황, 성장 근거, 지표, 리스크, 계획을 균형 있게 쓴다.', '성장 가능성과 리스크를 함께 제시하고 지표가 없으면 숫자를 만들지 않는다.', '["사업 현황","성장 근거","리스크"]', '["근거 없는 전망","리스크 은폐"]', '{"credibility":0.4,"evidence":0.35,"balance":0.25}'),
('genre_operation_manual_core', 'operation_manual', 'OFFICE', 'operation_manual_core', '운영 매뉴얼', 'PROCESS', '절차, 체크리스트, 예외 상황, 주의 사항을 단계별로 쓴다.', '작업 순서, 체크리스트, 예외 상황, 주의 사항을 따라 하기 쉽게 단계화한다.', '["1단계","확인 항목","예외 처리"]', '["추상 지시","순서 누락"]', '{"actionability":0.45,"completeness":0.3,"clarity":0.25}'),
('genre_assignment_core', 'assignment', 'OFFICE', 'assignment_core', '과제/분석문', 'ACADEMIC', '주장, 근거, 사례, 분석, 결론을 학술적이되 자연스럽게 구성한다.', '주장과 근거를 분리하고 사례, 분석, 결론이 논리적으로 이어지게 쓴다.', '["주장","근거","사례","분석"]', '["자료 없는 단정","요약만 있는 결론"]', '{"logic":0.4,"evidence":0.35,"clarity":0.25}'),
('genre_presentation_core', 'presentation', 'OFFICE', 'presentation_core', '발표 흐름', 'PRESENTATION', '슬라이드 흐름에 맞게 핵심 메시지, 근거, 전환 문장을 만든다.', '핵심 메시지를 짧게 두고 근거와 다음 슬라이드로 넘어가는 전환 문장을 함께 만든다.', '["핵심 메시지","근거","전환 문장"]', '["슬라이드에 긴 문단","전환 없는 나열"]', '{"clarity":0.4,"flow":0.3,"audienceFit":0.3}')
ON CONFLICT ("genre_key", "technique_key") DO NOTHING;
