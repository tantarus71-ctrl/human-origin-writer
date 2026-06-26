import type { BusinessIdeaSnapshot, BusinessPlanHubInput } from "./businessPlanHubTypes";

function includesAny(text: string, words: string[]) {
  return words.some((word) => text.includes(word));
}

export function classifyBusinessIdea(input: BusinessPlanHubInput): BusinessIdeaSnapshot {
  const text = [input.text, ...(input.userAnswers?.map((answer) => answer.answer) ?? [])].join(" ");
  const industry = includesAny(text, ["카페", "음식", "식당", "F&B", "프랜차이즈"])
    ? "LOCAL_FNB"
    : includesAny(text, ["관광", "숙박", "여행", "체험"])
      ? "TOURISM_LOCAL"
      : includesAny(text, ["교육", "학습", "강의", "수업"])
        ? "EDUCATION"
        : includesAny(text, ["물류", "배송", "재고"])
          ? "LOGISTICS"
          : includesAny(text, ["제조", "품질", "공정"])
            ? "MANUFACTURING"
            : "AI_SAAS";

  return {
    title: text.slice(0, 24).trim() || "신규 사업 아이템",
    oneLineSummary: text.slice(0, 120).trim() || "사용자 입력을 바탕으로 사업 아이템을 구조화한다.",
    industry,
    subIndustry: industry === "AI_SAAS" ? "업무 자동화/문서 지능화" : undefined,
    targetCustomer: includesAny(text, ["고객센터", "문의", "상담"]) ? "반복 문의를 처리하는 고객센터와 운영팀" : "초기 검증이 필요한 목표 고객군",
    problemStatement: includesAny(text, ["문제", "불편", "어려움"]) ? text.slice(0, 160) : "고객이 반복적으로 겪는 불편과 기존 대안의 한계를 확인해야 한다.",
    solutionStatement: includesAny(text, ["AI", "자동", "서비스", "플랫폼"]) ? text.slice(0, 160) : "핵심 기능과 제공 방식을 MVP 기준으로 좁혀야 한다.",
  };
}
