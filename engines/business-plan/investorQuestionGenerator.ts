import type { BusinessIdeaSnapshot, BusinessPlanHubQuestion, JudgeQuestionDraft } from "./businessPlanHubTypes";

export function generateBusinessPlanQuestions(): BusinessPlanHubQuestion[] {
  return [
    ["PROBLEM", "고객이 지금 겪는 가장 큰 불편은 무엇입니까?", "PROBLEM_DETAIL", 1],
    ["CUSTOMER", "돈을 지불할 고객은 누구입니까?", "PAYING_CUSTOMER", 1],
    ["SOLUTION", "첫 버전 MVP에 꼭 들어갈 기능은 무엇입니까?", "MVP_SCOPE", 2],
    ["MARKET_SIZE", "시장 규모를 어떤 방식으로 계산할 것입니까?", "MARKET_METHOD", 2],
    ["BUSINESS_MODEL", "과금 단위와 단가는 무엇입니까?", "PRICING", 1],
    ["GO_TO_MARKET", "첫 90일에 어떤 고객을 만납니까?", "FIRST_CUSTOMERS", 2],
    ["RISK", "가장 큰 실패 가능성은 무엇입니까?", "RISK", 1],
  ].map(([sectionType, questionText, inputType, priority]) => ({
    sectionType: String(sectionType),
    questionText: String(questionText),
    inputType: String(inputType),
    priority: Number(priority),
    isRequired: Number(priority) === 1,
  }));
}

export function generateJudgeQuestions(idea: BusinessIdeaSnapshot): JudgeQuestionDraft[] {
  return [
    {
      sectionType: "BUSINESS_MODEL",
      industry: idea.industry,
      questionText: "고객이 실제로 돈을 내는 지점은 어디입니까?",
      questionIntent: "지불 주체와 과금 단위 확인",
      riskLevel: "HIGH",
      goodAnswerPattern: "과금 단위, 가격 기준, 무료/유료 경계, 반복 결제 가능성을 구체적으로 답한다.",
      badAnswerPattern: "다양한 수익모델을 검토할 예정이라고만 답한다.",
    },
    {
      sectionType: "MARKET_SIZE",
      industry: idea.industry,
      questionText: "시장 규모 주장의 근거 데이터는 무엇입니까?",
      questionIntent: "TAM/SAM/SOM 또는 bottom-up 근거 확인",
      riskLevel: "HIGH",
      goodAnswerPattern: "공공통계, 상권, 경쟁사, 사용자 입력 등 출처와 계산식을 함께 제시한다.",
      badAnswerPattern: "시장이 크고 성장 가능성이 높다고만 답한다.",
    },
    {
      sectionType: "RISK",
      industry: idea.industry,
      questionText: "고객이 돈을 내지 않을 가능성에 어떻게 대응합니까?",
      questionIntent: "수익성/고객 검증 리스크 확인",
      riskLevel: "MEDIUM",
      goodAnswerPattern: "파일럿, 결제 의향 검증, 가격 테스트, 이탈 지표를 제시한다.",
      badAnswerPattern: "서비스 품질이 좋으면 고객이 늘 것이라고 답한다.",
    },
  ];
}
