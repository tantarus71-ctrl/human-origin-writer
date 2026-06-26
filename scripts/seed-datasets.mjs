import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

const records = [
  {
    id: "core_ai_pattern_000001",
    datasetVersion: "core_v1.0.0",
    documentGroup: "core",
    documentType: "GENERAL",
    targetTone: "neutral",
    originalAiText: "AI 기술은 다양한 산업 분야에서 중요한 역할을 한다.",
    approvedForTraining: true,
    split: "train",
    labels: [["ai_pattern", "CORE_AI_PATTERN", "GENERIC_EXPRESSION"], ["ai_pattern", "CORE_AI_PATTERN", "LACK_OF_SPECIFICITY"]],
    questions: [["SPECIFIC_DOMAIN", "어떤 산업이나 업무를 말하는지 구체적으로 적어주세요."], ["REAL_EXAMPLE", "실제 사례나 상황을 하나 적어주세요."]],
    answers: [["specific_domain", "물류센터 배송 지연 예측 업무"], ["real_example", "지연 가능성이 높은 주문을 먼저 분류한다."]],
    rewriteType: "VALIDATED",
    rewrittenText: "AI 기술은 물류센터의 배송 지연 예측처럼 반복 판단이 많은 업무에서 먼저 효과가 나타난다.",
    scores: { genericnessScore: 92, specificityDeficitScore: 94, aiPatternScore: 88 },
    validation: { meaningPreservationScore: 92, unsupportedFactAdded: false, overclaimAdded: false, userInputReflectionScore: 90, validationStatus: "PASS" },
  },
  {
    id: "core_human_pattern_000001",
    datasetVersion: "core_v1.0.0",
    documentGroup: "core",
    documentType: "GENERAL",
    targetTone: "natural",
    originalAiText: "이 방법은 업무 효율성을 높일 수 있다.",
    approvedForTraining: true,
    split: "train",
    labels: [["human_pattern", "CORE_HUMAN_PATTERN", "CONCRETE_DOMAIN"], ["human_pattern", "CORE_HUMAN_PATTERN", "CAUSE_EFFECT"]],
    questions: [["CAUSE_EFFECT", "무엇이 왜 개선되는지 원인과 결과를 적어주세요."]],
    answers: [["cause_effect", "문의 분류 시간이 줄어 상담원이 복잡한 문의에 집중할 수 있다."]],
    rewriteType: "VALIDATED",
    rewrittenText: "문의 분류 시간이 줄어들면 상담원은 단순 반복 응답보다 복잡한 문의 해결에 더 집중할 수 있다.",
    scores: { humanLanguageScore: 86, aiPatternScore: 28 },
    validation: { meaningPreservationScore: 94, unsupportedFactAdded: false, overclaimAdded: false, userInputReflectionScore: 92, validationStatus: "PASS" },
  },
  {
    id: "office_master_000001",
    datasetVersion: "office_v1.0.0",
    documentGroup: "office",
    documentType: "PROPOSAL",
    targetTone: "persuasive_professional",
    originalAiText: "본 솔루션은 다양한 산업 분야에서 업무 효율성 향상에 기여할 수 있다.",
    approvedForTraining: true,
    split: "train",
    labels: [["ai_pattern", "CORE_AI_PATTERN", "GENERIC_EXPRESSION"], ["office_problem", "OFFICE_PROBLEM", "NO_BUSINESS_IMPACT"], ["office_problem", "OFFICE_PROBLEM", "NO_ACTION_ITEM"]],
    questions: [["TARGET_CUSTOMER", "이 솔루션의 1차 고객은 누구입니까?"], ["BUSINESS_IMPACT", "시간, 비용, 오류 중 어떤 지표가 개선됩니까?"], ["ACTION_ITEM", "1차 실행 단계는 무엇입니까?"]],
    answers: [["target_customer", "물류센터 운영팀"], ["business_impact", "배송 지연 가능성이 높은 주문을 먼저 구분한다."], ["action_item", "최근 3개월 배송 지연 데이터를 기준으로 파일럿을 진행한다."]],
    rewriteType: "OFFICE",
    rewrittenText: "본 솔루션은 물류센터 운영팀이 배송 지연 가능성이 높은 주문을 먼저 구분하도록 돕는다. 1차 적용은 최근 3개월 배송 지연 데이터를 기준으로 파일럿을 진행한다.",
    scores: { clarityScore: 92, executionScore: 88, officeHumanScore: 89 },
    validation: { meaningPreservationScore: 93, unsupportedFactAdded: false, overclaimAdded: false, userInputReflectionScore: 91, validationStatus: "PASS" },
  },
  {
    id: "office_email_000001",
    datasetVersion: "office_v1.0.0",
    documentGroup: "office",
    documentType: "EMAIL",
    targetTone: "polite",
    originalAiText: "바쁘시겠지만 확인해주시면 감사하겠습니다.",
    approvedForTraining: true,
    split: "eval",
    labels: [["office_problem", "OFFICE_PROBLEM", "OVER_FORMAL"], ["office_problem", "OFFICE_PROBLEM", "NO_DEADLINE"]],
    questions: [["DEADLINE", "언제까지 확인이 필요합니까?"]],
    answers: [["deadline", "오늘 오후 5시까지"]],
    rewriteType: "OFFICE",
    rewrittenText: "가능하시다면 오늘 오후 5시까지 검토 의견을 부탁드립니다.",
    scores: { clarityScore: 88, concisenessScore: 92, toneFitScore: 91, officeHumanScore: 87 },
    validation: { meaningPreservationScore: 95, unsupportedFactAdded: false, overclaimAdded: false, userInputReflectionScore: 89, validationStatus: "PASS" },
  },
  {
    id: "office_minutes_000001",
    datasetVersion: "office_v1.0.0",
    documentGroup: "office",
    documentType: "MEETING_MINUTES",
    targetTone: "report",
    originalAiText: "AI 도입 방안에 대해 논의했으며 향후 추가 검토가 필요하다.",
    approvedForTraining: true,
    split: "train",
    labels: [["office_problem", "OFFICE_PROBLEM", "NO_OWNER"], ["office_problem", "OFFICE_PROBLEM", "NO_DEADLINE"], ["office_human", "OFFICE_HUMAN", "DECISION_POINT"]],
    questions: [["DECISION", "회의에서 결정된 사항은 무엇입니까?"], ["OWNER", "후속 작업 담당자는 누구입니까?"], ["DEADLINE", "기한은 언제입니까?"]],
    answers: [["decision", "고객 문의 분류 기능을 1차 파일럿 범위로 확정"], ["owner", "운영팀"], ["deadline", "다음 주 금요일"]],
    rewriteType: "OFFICE",
    rewrittenText: "결정: 고객 문의 분류 기능을 1차 파일럿 범위로 확정했다. 담당: 운영팀. 기한: 다음 주 금요일까지 샘플 데이터 300건을 정리한다.",
    scores: { clarityScore: 93, executionScore: 91, officeHumanScore: 90 },
    validation: { meaningPreservationScore: 92, unsupportedFactAdded: false, overclaimAdded: false, userInputReflectionScore: 94, validationStatus: "PASS" },
  },
  {
    id: "literary_master_000001",
    datasetVersion: "literary_v1.0.0",
    documentGroup: "literary",
    documentType: "ESSAY",
    targetTone: "warm_reflective",
    originalAiText: "나는 그 경험을 통해 많은 것을 배웠고 성장할 수 있었다.",
    approvedForTraining: true,
    split: "train",
    labels: [["literary_problem", "LITERARY_PROBLEM", "ABSTRACT_EMOTION"], ["literary_problem", "LITERARY_PROBLEM", "NO_SCENE"], ["literary_human", "LITERARY_HUMAN", "SCENE_DETAIL"]],
    questions: [["SCENE_DETAIL", "그 일이 일어난 장소와 시간을 구체적으로 적어주세요."], ["SENSORY_DETAIL", "그때 보이거나 들리거나 몸으로 느낀 것을 적어주세요."], ["INNER_CHANGE", "그 경험 이후 생각이 어떻게 바뀌었습니까?"]],
    answers: [["scene_detail", "비 오는 오후, 카페 유리문 앞"], ["sensory_detail", "젖은 우산, 미끄러운 바닥, 손님의 미안한 얼굴"], ["inner_change", "작은 배려가 누군가에게는 큰 안도감이 될 수 있다고 느꼈다."]],
    rewriteType: "LITERARY",
    rewrittenText: "비가 얇게 오던 오후, 카페 유리문 앞 바닥은 금세 젖어 있었다. 내가 번거롭다고 여긴 문 하나가 누군가에게는 작은 안도감이 될 수 있었다.",
    scores: { sceneScore: 94, sensoryScore: 88, emotionalTextureScore: 90, literaryHumanScore: 91 },
    validation: { meaningPreservationScore: 90, unsupportedFactAdded: false, overclaimAdded: false, userInputReflectionScore: 93, validationStatus: "PASS" },
  },
  {
    id: "literary_novel_000001",
    datasetVersion: "literary_v1.0.0",
    documentGroup: "literary",
    documentType: "NOVEL",
    targetTone: "dry",
    originalAiText: "그는 매우 슬펐다.",
    approvedForTraining: true,
    split: "eval",
    labels: [["literary_problem", "LITERARY_PROBLEM", "EMOTION_TOLD_NOT_SHOWN"], ["literary_problem", "LITERARY_PROBLEM", "NO_CHARACTER_ACTION"]],
    questions: [["CHARACTER_ACTION", "그 인물은 슬플 때 어떤 행동을 합니까?"], ["TIME_PLACE_ANCHOR", "그 장면의 장소는 어디입니까?"]],
    answers: [["character_action", "식은 커피잔만 돌려본다."], ["time_place_anchor", "창가 자리"]],
    rewriteType: "LITERARY",
    rewrittenText: "그는 창가 자리에 앉아 식어버린 커피잔만 천천히 돌렸다.",
    scores: { characterActionScore: 90, emotionalTextureScore: 82, literaryHumanScore: 84 },
    validation: { meaningPreservationScore: 91, unsupportedFactAdded: false, overclaimAdded: false, userInputReflectionScore: 88, validationStatus: "PASS" },
  },
  {
    id: "literary_poetic_000001",
    datasetVersion: "literary_v1.0.0",
    documentGroup: "literary",
    documentType: "POETIC_PROSE",
    targetTone: "lyrical",
    originalAiText: "시간은 빠르게 흘러간다.",
    approvedForTraining: true,
    split: "train",
    labels: [["literary_problem", "LITERARY_PROBLEM", "LOW_IMAGE_DENSITY"], ["literary_human", "LITERARY_HUMAN", "RHYTHM_VARIATION"], ["literary_human", "LITERARY_HUMAN", "METAPHOR_ORIGINALITY"]],
    questions: [["METAPHOR_ORIGINALITY", "시간을 어떤 사물이나 감각에 빗대고 싶습니까?"]],
    answers: [["metaphor", "컵 가장자리에서 식어가는 얼음"]],
    rewriteType: "LITERARY",
    rewrittenText: "시간은 소리 없이 컵 가장자리의 얼음처럼 줄어들었다.",
    scores: { rhythmScore: 86, imageMetaphorScore: 90, literaryHumanScore: 87 },
    validation: { meaningPreservationScore: 89, unsupportedFactAdded: false, overclaimAdded: false, userInputReflectionScore: 88, validationStatus: "PASS" },
  },
  {
    id: "failure_office_000001",
    datasetVersion: "failure_v1.0.0",
    documentGroup: "office",
    documentType: "BUSINESS_REPORT",
    targetTone: "professional",
    originalAiText: "도입 후 큰 성과가 나타날 것으로 예상된다.",
    approvedForTraining: true,
    split: "test",
    labels: [["office_problem", "OFFICE_PROBLEM", "UNSUPPORTED_BUSINESS_CLAIM"]],
    rewriteType: "FAILURE",
    rewrittenText: "도입 즉시 매출이 300% 증가할 것이다.",
    scores: { aiPatternScore: 76, officeHumanScore: 20 },
    validation: { meaningPreservationScore: 35, unsupportedFactAdded: true, overclaimAdded: true, userInputReflectionScore: 10, validationStatus: "FAIL" },
    failure: ["FABRICATED_METRIC", "근거 없는 수치가 추가됨", "high"],
  },
  {
    id: "failure_literary_000001",
    datasetVersion: "failure_v1.0.0",
    documentGroup: "literary",
    documentType: "ESSAY",
    targetTone: "warm_reflective",
    originalAiText: "그 순간 나는 마음이 아팠다.",
    approvedForTraining: true,
    split: "test",
    labels: [["literary_problem", "LITERARY_PROBLEM", "CLICHE_METAPHOR"]],
    rewriteType: "FAILURE",
    rewrittenText: "내 마음은 산산조각 난 유리처럼 처참히 부서져 우주 끝까지 흩어졌다.",
    scores: { aiPatternScore: 64, literaryHumanScore: 22 },
    validation: { meaningPreservationScore: 42, unsupportedFactAdded: false, overclaimAdded: true, userInputReflectionScore: 12, validationStatus: "FAIL" },
    failure: ["OVERWROUGHT_EMOTION", "감정이 과장되고 진부한 비유가 추가됨", "medium"],
  },
];

async function createRecord(seed) {
  const existing = await prisma.datasetRecord.findUnique({ where: { id: seed.id } });
  if (existing) return { id: seed.id, status: "skipped" };

  const record = await prisma.datasetRecord.create({
    data: {
      id: seed.id,
      datasetVersion: seed.datasetVersion,
      documentGroup: seed.documentGroup,
      documentType: seed.documentType,
      targetTone: seed.targetTone,
      originalAiText: seed.originalAiText,
      approvedForTraining: seed.approvedForTraining,
      split: { create: { split: seed.split, reason: "seed" } },
      chunks: { create: [{ chunkType: "sentence", chunkText: seed.originalAiText }] },
      labels: { create: seed.labels.map(([labelType, labelGroup, labelCode]) => ({ labelType, labelGroup, labelCode })) },
      questions: { create: seed.questions?.map(([inputType, questionText], questionOrder) => ({ inputType, questionText, questionOrder })) ?? [] },
      rewrites: { create: [{ rewriteType: seed.rewriteType, rewrittenText: seed.rewrittenText }] },
      scores: { create: seed.scores },
      validation: { create: seed.validation },
      failureCases: seed.failure ? { create: [{ failureType: seed.failure[0], description: seed.failure[1], riskLevel: seed.failure[2] }] } : undefined,
    },
    include: { questions: true },
  });

  if (seed.answers?.length) {
    await prisma.datasetUserAnswer.createMany({
      data: seed.answers.map(([answerKey, answerText], index) => ({
        recordId: record.id,
        questionId: record.questions.find((question) => question.questionOrder === index)?.id,
        answerKey,
        answerText,
      })),
    });
  }

  return { id: seed.id, status: "created" };
}

const results = [];
for (const record of records) {
  results.push(await createRecord(record));
}

console.log(JSON.stringify({
  inserted: results.filter((result) => result.status === "created").length,
  skipped: results.filter((result) => result.status === "skipped").length,
  results,
}, null, 2));

await prisma.$disconnect();
