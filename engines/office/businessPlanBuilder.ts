import type { DocumentType, TransformMode } from "@/types/document";

type BusinessPlanUserAnswer = {
  answer: string;
};

export type BusinessPlanSection = {
  key: string;
  title: string;
  fallback: string;
  compactFallback: string;
  markers: string[];
};

export type BusinessPlanSummary = {
  businessPlanScore: number;
  structureScore: number;
  executionScore: number;
  evidenceAssumptionScore: number;
  revenueModelScore: number;
  riskResponseScore: number;
  sentenceClarityScore: number;
  missingSections: string[];
  riskFlags: string[];
  criticalRisk: boolean;
  reasons: string[];
  pptOutline: BusinessPlanPptOutline;
};

export type BusinessPlanPptSlide = {
  slideNo: number;
  slideType: string;
  title: string;
  subtitle?: string;
  bullets: string[];
  speakerNotes: string;
  visualHint: string;
  layout: string;
};

export type BusinessPlanPptDesignTokens = {
  format: "WIDE_16_9";
  background: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  border: string;
  fontTitle: number;
  fontBody: number;
  radius: number;
  spacing: number;
};

export type BusinessPlanPptOutline = {
  deckTitle: string;
  recommendedFormat: "WIDE_16_9";
  designStyle: string;
  designTokens: BusinessPlanPptDesignTokens;
  slides: BusinessPlanPptSlide[];
};

const sbaTraditionalSections = [
  "요약",
  "회사/사업 설명",
  "시장 분석",
  "조직/운영",
  "제품/서비스",
  "마케팅/영업",
  "자금/비용",
  "재무 전망",
  "부록",
];

const leanStartupSections = [
  "핵심 파트너",
  "핵심 활동",
  "핵심 자원",
  "가치 제안",
  "고객 관계",
  "고객군",
  "채널",
  "비용 구조",
  "수익 흐름",
];

export const businessPlanSections: BusinessPlanSection[] = [
  {
    key: "overview",
    title: "1. 사업 개요",
    fallback: "원문과 사용자 답변을 기준으로 사업의 목적, 고객, 제공 가치를 요약한다. 아직 사업명과 운영 범위는 확정 정보가 부족하다. [추가 확인 필요: 사업명, 핵심 제공 가치, 운영 범위]",
    compactFallback: "사업의 목적과 제공 가치를 원문 기준으로 요약한다. [추가 확인 필요: 사업명, 운영 범위]",
    markers: ["사업 개요", "요약", "Executive summary"],
  },
  {
    key: "problem",
    title: "2. 해결하려는 문제",
    fallback: "이 사업은 고객이나 운영자가 겪는 반복 불편을 줄이는 문제에서 출발한다. 문제의 빈도, 비용, 현재 대안은 검증 자료로 보강해야 한다. [추가 확인 필요: 문제 상황, 발생 빈도, 현재 대안]",
    compactFallback: "고객 또는 운영자가 겪는 핵심 불편을 해결 대상으로 둔다. [추가 확인 필요: 문제 빈도, 현재 대안]",
    markers: ["해결하려는 문제", "문제 정의", "문제"],
  },
  {
    key: "customer",
    title: "3. 목표 고객",
    fallback: "목표 고객은 원문과 답변에 드러난 고객군을 우선 대상으로 설정한다. 구매 결정자, 실제 사용자, 반복 사용 가능성은 분리해서 확인해야 한다. [추가 확인 필요: 고객군, 구매자, 실제 사용자]",
    compactFallback: "초기 고객군을 우선 설정하되 구매자와 실제 사용자는 분리해 검증한다. [추가 확인 필요: 고객군]",
    markers: ["목표 고객", "고객군", "Customer segments", "고객"],
  },
  {
    key: "market",
    title: "4. 시장/수요 가정",
    fallback: "시장 규모나 수요를 임의 수치로 만들지 않는다. 먼저 어떤 고객군에서 수요를 검증할지 정하고, 인터뷰, 파일럿, 기존 문의량 같은 자료로 확인한다. [가정 필요: 시장 범위, 수요 근거, 검증 방법]",
    compactFallback: "시장 규모는 단정하지 않고 초기 고객군에서 수요를 검증한다. [가정 필요: 수요 근거]",
    markers: ["시장/수요 가정", "시장 분석", "Market analysis", "시장", "수요"],
  },
  {
    key: "product",
    title: "5. 제품/서비스 설명",
    fallback: "제품 또는 서비스는 사용자가 제시한 문제를 처리 가능한 기능과 운영 방식으로 제공해야 한다. 초기 MVP 범위, 제공 방식, 고객 경험 흐름을 별도로 확정한다. [추가 확인 필요: 핵심 기능, 제공 방식, MVP 범위]",
    compactFallback: "제품/서비스는 문제 해결에 필요한 핵심 기능부터 MVP로 좁힌다. [추가 확인 필요: 핵심 기능]",
    markers: ["제품/서비스 설명", "제품/서비스", "Service or product line", "제품", "서비스"],
  },
  {
    key: "value_proposition",
    title: "6. 핵심 가치 제안",
    fallback: "핵심 가치는 고객이 실제로 줄일 수 있는 시간, 비용, 실수, 의사결정 부담으로 표현한다. 막연한 혁신이나 경쟁력보다 고객 행동 변화와 운영 지표를 중심으로 쓴다. [추가 확인 필요: 고객이 얻는 변화, 측정 지표]",
    compactFallback: "고객이 줄일 수 있는 시간, 비용, 실수, 판단 부담을 가치로 제시한다. [추가 확인 필요: 측정 지표]",
    markers: ["핵심 가치 제안", "가치 제안", "Value proposition"],
  },
  {
    key: "differentiation",
    title: "7. 차별화 요소",
    fallback: "차별화 요소는 기존 대안보다 더 명확하거나 빠르거나 운영 부담을 줄이는 지점에서 확인해야 한다. 경쟁 대안 대비 차이를 단정하지 말고 검증 기준으로 제시한다. [추가 확인 필요: 경쟁 대안, 차별 기준, 검증 방법]",
    compactFallback: "차별화는 기존 대안 대비 검증 가능한 차이로 제시한다. [추가 확인 필요: 경쟁 대안]",
    markers: ["차별화 요소", "차별화", "competitive", "경쟁"],
  },
  {
    key: "revenue",
    title: "8. 수익 모델",
    fallback: "수익 모델은 과금 방식, 반복 매출 가능성, 가격 기준을 구분해 정리한다. 단가, 결제 주기, 무료/유료 전환 기준은 근거가 있을 때만 적는다. [추가 확인 필요: 과금 방식, 가격 기준, 반복 매출 여부]",
    compactFallback: "수익 모델은 과금 방식과 반복 매출 가능성을 중심으로 정리한다. [추가 확인 필요: 가격 기준]",
    markers: ["수익 모델", "수익 흐름", "Revenue streams", "매출", "과금"],
  },
  {
    key: "activities",
    title: "9. 핵심 활동 및 실행 계획",
    fallback: "핵심 활동은 문제 검증, MVP 구성, 초기 고객 테스트, 피드백 반영 순서로 정리한다. 각 단계는 담당 역할, 산출물, 완료 기준이 있어야 실행 가능하다. [추가 확인 필요: 단계별 담당자, 산출물, 완료 기준]",
    compactFallback: "실행은 문제 검증, MVP, 초기 테스트, 개선 순서로 둔다. [추가 확인 필요: 담당자, 완료 기준]",
    markers: ["핵심 활동", "실행 계획", "Key activities", "실행"],
  },
  {
    key: "operation",
    title: "10. 운영/인력 계획",
    fallback: "운영은 개발, 고객 지원, 품질 관리, 데이터 관리 역할로 나누어 정리한다. 인력 수는 원문에 근거가 없으면 만들지 않고 필요한 역할과 역량만 제시한다. [추가 확인 필요: 역할, 운영 프로세스, 필요 역량]",
    compactFallback: "운영은 개발, 고객 지원, 품질 관리, 데이터 관리 역할로 나눈다. [추가 확인 필요: 필요 역량]",
    markers: ["운영/인력 계획", "조직/운영", "Organization and management", "운영", "인력"],
  },
  {
    key: "channels",
    title: "11. 마케팅/영업 채널",
    fallback: "마케팅과 영업은 목표 고객이 실제로 모여 있는 채널에서 검증한다. 유입 채널, 제안 방식, 고객 관계, 전환 기준을 나누어 정리한다. [추가 확인 필요: 채널, 영업 방식, 전환 기준]",
    compactFallback: "초기 채널은 목표 고객이 모여 있는 곳에서 검증한다. [추가 확인 필요: 유입 채널, 전환 기준]",
    markers: ["마케팅/영업 채널", "마케팅/영업", "Marketing and sales", "Channels", "채널", "영업"],
  },
  {
    key: "cost",
    title: "12. 비용 구조",
    fallback: "비용 구조는 개발비, 운영비, 외부 도구/API 비용, 고객 지원 비용으로 나누어 검토한다. 구체 금액은 근거 없이 제시하지 않는다. [추가 확인 필요: 초기 비용, 고정비, 변동비]",
    compactFallback: "비용은 개발, 운영, 외부 도구, 고객 지원으로 나누어 검토한다. [추가 확인 필요: 고정비, 변동비]",
    markers: ["비용 구조", "Cost structure", "자금/비용", "비용"],
  },
  {
    key: "metrics",
    title: "13. 예상 성과 및 측정 지표",
    fallback: "예상 성과는 성공 단정이 아니라 측정할 지표로 제시한다. 초기에는 처리 시간, 반복 문의 감소, 전환율, 사용 지속률, 고객 만족도 같은 지표를 추적한다. [추가 확인 필요: 핵심 지표, 측정 주기, 목표 기준]",
    compactFallback: "성과는 단정하지 않고 처리 시간, 전환율, 지속률 같은 지표로 측정한다. [추가 확인 필요: 목표 기준]",
    markers: ["예상 성과 및 측정 지표", "예상 성과", "Financial projections", "재무 전망", "성과", "지표"],
  },
  {
    key: "risk",
    title: "14. 리스크 및 대응 방안",
    fallback: "주요 리스크는 고객 검증 부족, 데이터/품질 문제, 비용 증가, 운영 부담, 경쟁 대안이다. 대응은 작은 파일럿, 지표 관리, 비용 상한, 고객 피드백 반영으로 시작한다. [추가 확인 필요: 우선순위 리스크, 대응 책임자]",
    compactFallback: "리스크는 고객 검증, 데이터 품질, 비용, 운영, 경쟁 관점으로 관리한다. [추가 확인 필요: 대응 책임자]",
    markers: ["리스크 및 대응 방안", "리스크", "위험", "대응"],
  },
  {
    key: "timeline",
    title: "15. 추진 일정",
    fallback: "추진 일정은 문제 검증, MVP 제작, 초기 테스트, 개선, 확장 검토 단계로 나눈다. 날짜와 기간은 원문에 근거가 없으면 확정하지 않는다. [추가 확인 필요: 단계별 일정, 마일스톤, 검토일]",
    compactFallback: "일정은 문제 검증, MVP, 초기 테스트, 개선, 확장 검토 단계로 둔다. [추가 확인 필요: 마일스톤]",
    markers: ["추진 일정", "향후 일정", "일정", "milestone"],
  },
  {
    key: "open_items",
    title: "16. 추가 확인 필요 항목",
    fallback: "사업명, 고객군, 가격 기준, 수요 근거, 비용 구조, 담당 역할, 일정, 핵심 지표는 추가 확인이 필요하다. 이 항목이 채워져야 투자자, 지원사업, 내부 검토자가 실행 가능성을 판단할 수 있다.",
    compactFallback: "고객군, 가격, 수요 근거, 비용, 담당 역할, 일정, 지표는 추가 확인이 필요하다.",
    markers: ["추가 확인 필요 항목", "추가 확인", "Appendix", "부록"],
  },
];

export function isBusinessPlanDocument(transformMode: TransformMode, documentType: DocumentType | string) {
  return transformMode === "OFFICE" && documentType === "business_plan";
}

export function buildBusinessPlanPrompt(input: {
  transformMode: TransformMode;
  documentType: DocumentType | string;
  targetLength?: number;
}) {
  if (!isBusinessPlanDocument(input.transformMode, input.documentType)) return "";
  const lengthRule = input.targetLength
    ? `목표 글자수는 공백 포함 약 ${input.targetLength}자이며 최종 결과는 90~110% 범위에 맞춘다.`
    : "목표 글자수가 없으면 각 섹션을 2~4문장으로 작성한다.";

  return [
    "[Business Plan Dedicated Engine]",
    "documentType이 business_plan이면 일반 사무 문장 변환을 중단하고 사업계획서 전용 엔진으로 처리한다.",
    "목표: 사용자의 짧은 설명, AI 초안, 추가 답변을 투자자, 지원사업, 내부 검토자가 읽을 수 있는 사업계획서로 재구성한다.",
    "Business Plan Dataset Hub 기준을 적용한다: 외부 시장 데이터, 내부 사업계획서 문장 데이터, 업종별 KPI, 재무 추정 템플릿, 투자자/심사위원 질문, 실패 사례, 오답노트를 함께 참조한다.",
    "사업계획서는 글쓰기 결과물이 아니라 사업 판단 문서다. 문장 미화보다 문제-고객-시장-수익-실행-재무-리스크 검증을 우선한다.",
    `전통형 참조 항목: ${sbaTraditionalSections.join(", ")}`,
    `린 스타트업 참조 항목: ${leanStartupSections.join(", ")}`,
    lengthRule,
    "반드시 아래 16개 섹션을 같은 순서로 포함한다.",
    ...businessPlanSections.map((section) => `- ${section.title}`),
    "각 섹션은 제목과 2~4문장으로 구성한다. 목표 글자수가 짧으면 문장은 짧게 쓰되 섹션은 누락하지 않는다.",
    "원문에 없는 매출, 시장 규모, 고객 수, 투자 금액, 인력 수, 기간, 날짜, 조직명은 만들지 않는다.",
    "필요한데 정보가 부족하면 [추가 확인 필요] 또는 [가정 필요]로 표시한다.",
    "성공할 것이다, 큰 성장이 기대된다, 압도적 경쟁력 같은 표현은 금지한다.",
    "추상어는 실제 사업 활동, 고객 행동, 운영 지표, 검증 조건으로 바꾼다.",
    "시장 규모는 TAM/SAM/SOM 또는 bottom-up 계산식으로 표시하고, 필요한 외부 데이터가 없으면 확정 수치 대신 필요 데이터와 출처 후보를 쓴다.",
    "수익모델은 과금 단위, 단가, 고객 수, 전환율, 이탈률, CAC/LTV 같은 가정을 분리한다.",
    "심사위원이 물을 질문을 예상하고, 약한 부분은 추가 확인 항목 또는 리스크로 남긴다.",
    "예상 성과는 단정하지 말고 측정 지표 중심으로 쓴다.",
    "리스크는 고객 검증, 데이터/품질, 비용, 운영, 경쟁 관점으로 반드시 포함한다.",
    "최종 출력은 사업계획서 문서처럼 보여야 하며, 단순히 문장을 길게 늘린 결과가 아니어야 한다.",
  ].join("\n");
}

function normalizeText(text: string) {
  return text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function compactSource(input: { originalText: string; userAnswers?: BusinessPlanUserAnswer[] }) {
  const answers = input.userAnswers?.map((answer) => answer.answer.trim()).filter(Boolean).join(" ") ?? "";
  return normalizeText([input.originalText, answers].filter(Boolean).join("\n")).slice(0, 900);
}

function splitSentences(text: string) {
  return normalizeText(text)
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?。！？]|다\.|요\.|니다\.|한다\.|된다\.)\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function extractSection(text: string, section: BusinessPlanSection) {
  const lines = normalizeText(text).split("\n");
  const titleIndex = lines.findIndex((line) => section.markers.some((marker) => line.includes(marker)));
  if (titleIndex < 0) return "";
  const nextTitleIndex = lines.findIndex((line, index) => index > titleIndex && /^\s*(?:\d{1,2}\.|#{1,3}\s*)/.test(line));
  return lines.slice(titleIndex + 1, nextTitleIndex < 0 ? undefined : nextTitleIndex).join("\n").trim();
}

function sanitizeUnsupportedClaims(text: string, source: string) {
  let sanitized = text;
  const numericClaims = sanitized.match(/\d+(?:\.\d+)?\s*(?:개월|년|주|일|명|팀|개|건|원|만원|억원|%|퍼센트|배|회)/g) ?? [];
  for (const claim of numericClaims) {
    if (!source.includes(claim)) {
      sanitized = sanitized.replaceAll(claim, "[추가 확인 필요: 근거 수치]");
    }
  }

  return sanitized
    .replace(/후 \[추가 확인 필요: 근거 수치\] 이내에/g, "후 검증 기간을 정해")
    .replace(/일정은 \[추가 확인 필요: 근거 수치\]로 설정/g, "일정은 추가 확인 후 설정")
    .replace(/\[추가 확인 필요: 근거 수치\]로 설정/g, "추가 확인 후 설정")
    .replace(/성공할 것이다|성공할 것으로 보인다/g, "성공 여부는 검증 지표로 확인해야 한다")
    .replace(/큰 성장이 기대된다|높은 성장이 기대된다/g, "성장 가능성은 수요 검증 후 판단한다")
    .replace(/압도적 경쟁력|강력한 경쟁력/g, "검증 가능한 차별화 기준")
    .replace(/수요가 높아질 것으로 예상된다|수요가 높아질 것으로 예상됩니다/g, "수요 여부를 검증해야 한다")
    .replace(/업무 효율성이 향상될 것으로 기대한다|업무 효율성이 향상될 것으로 기대합니다/g, "업무 처리 기준과 측정 지표로 개선 여부를 확인한다")
    .replace(/고객층을 확대할 계획이다|고객층을 확대할 계획입니다/g, "검증된 채널을 기준으로 고객 확대 여부를 판단한다");
}

function padBusinessPlanToTarget(text: string, targetLength?: number) {
  if (!targetLength) return text;
  const min = Math.round(targetLength * 0.9);
  const max = Math.round(targetLength * 1.1);
  if (text.length >= min) return text.length <= max ? text : text.slice(0, max).trim();

  const safeAdditions = [
    "추가 검증은 고객 인터뷰, 파일럿 운영, 사용 로그, 비용 산정표를 통해 진행한다.",
    "각 가정은 담당자와 검토일을 정해 확인하고, 확인되지 않은 수치는 문서에 확정값으로 넣지 않는다.",
    "초기 실행 범위는 작게 잡고, 고객 반응과 운영 부담을 확인한 뒤 다음 단계로 넓힌다.",
    "성과 판단은 매출 단정이 아니라 처리 시간, 전환율, 유지율, 고객 만족도 같은 지표로 한다.",
  ];
  let padded = text;
  let index = 0;
  while (padded.length < min && padded.length + safeAdditions[index % safeAdditions.length].length + 1 <= max) {
    padded += `\n${safeAdditions[index % safeAdditions.length]}`;
    index += 1;
  }
  return padded;
}

function fitBodyToBudget(body: string, maxBodyLength?: number) {
  if (!maxBodyLength || body.length <= maxBodyLength) return body;
  const sentences = splitSentences(body);
  let fitted = "";
  for (const sentence of sentences) {
    const next = fitted ? `${fitted} ${sentence}` : sentence;
    if (next.length > maxBodyLength) break;
    fitted = next;
  }
  if (fitted.length >= 24) return fitted;
  return `${body.slice(0, Math.max(24, maxBodyLength - 12)).trim()}...`;
}

function buildSectionBody(section: BusinessPlanSection, found: string, source: string, maxBodyLength?: number) {
  const cleaned = normalizeText(found)
    .replace(/^(?:[-*]\s*)?#{1,6}\s*/gm, "")
    .replace(/^\d{1,2}\.\s*.+$/gm, "")
    .trim();
  const useCompact = Boolean(maxBodyLength && maxBodyLength < 90);
  let body = cleaned.length >= 35 ? cleaned : useCompact ? section.compactFallback : section.fallback;

  if (section.key === "overview" && cleaned.length < 35 && source) {
    body = useCompact
      ? `${source.slice(0, 70)} 이 내용을 사업 출발점으로 삼는다. [추가 확인 필요: 운영 범위]`
      : `${source} 이 내용을 사업계획서의 출발점으로 삼는다. 사업 범위, 고객군, 검증 기준은 별도로 확인해야 한다. [추가 확인 필요: 사업명, 핵심 제공 가치]`;
  }

  if (section.key === "product" && cleaned.length < 35 && source) {
    body = useCompact
      ? `${source.slice(0, 70)} 이 설명을 초기 제품/서비스 범위로 둔다. [추가 확인 필요: 핵심 기능]`
      : `${source} 이 설명을 제품 또는 서비스의 초기 범위로 정리한다. 실제 제공 기능과 운영 방식은 MVP 기준으로 좁혀야 한다. [추가 확인 필요: 핵심 기능, 제공 방식]`;
  }

  return fitBodyToBudget(sanitizeUnsupportedClaims(body, source), maxBodyLength);
}

export function formatBusinessPlanDocument(input: {
  text: string;
  originalText: string;
  userAnswers?: BusinessPlanUserAnswer[];
  targetLength?: number;
}) {
  const text = normalizeText(input.text);
  const source = compactSource(input);
  const titleLengthBudget = businessPlanSections.reduce((sum, section) => sum + section.title.length + 2, 0);
  const separatorBudget = (businessPlanSections.length - 1) * 2;
  const bodyBudget = input.targetLength
    ? Math.max(560, Math.round(input.targetLength * 1.03) - titleLengthBudget - separatorBudget)
    : undefined;
  const maxBodyLength = bodyBudget ? Math.max(44, Math.floor(bodyBudget / businessPlanSections.length)) : undefined;

  const formatted = businessPlanSections
    .map((section) => {
      const body = buildSectionBody(section, extractSection(text, section), source, maxBodyLength);
      return `${section.title}\n${body}`;
    })
    .join("\n\n");
  return padBusinessPlanToTarget(formatted, input.targetLength);
}

function hasAny(text: string, words: string[]) {
  return words.some((word) => text.includes(word));
}

function scoreByCoverage(text: string, words: string[], base = 45, step = 12) {
  const count = words.filter((word) => text.includes(word)).length;
  return Math.min(100, base + count * step);
}

function hasUnsupportedNumber(text: string) {
  return /\d+(?:\.\d+)?\s*(?:개월|년|주|일|명|원|만원|억원|%|퍼센트)/.test(text)
    && !/\[추가 확인 필요: 근거 수치\]/.test(text);
}

function sectionContentMap(text: string) {
  const normalized = normalizeText(text);
  const entries = new Map<string, string>();

  businessPlanSections.forEach((section, index) => {
    const nextSection = businessPlanSections[index + 1];
    const start = normalized.indexOf(section.title);
    if (start < 0) {
      entries.set(section.key, section.compactFallback);
      return;
    }
    const contentStart = start + section.title.length;
    const nextStart = nextSection ? normalized.indexOf(nextSection.title, contentStart) : -1;
    const content = normalized.slice(contentStart, nextStart >= 0 ? nextStart : undefined).trim();
    entries.set(section.key, content || section.compactFallback);
  });

  return entries;
}

function bulletsFromText(text: string, max = 3) {
  const cleaned = normalizeText(text)
    .replace(/\[[^\]]+\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const sentences = splitSentences(cleaned)
    .map((sentence) => sentence.replace(/[.。]$/g, "").trim())
    .filter((sentence) => sentence.length >= 8);

  if (sentences.length) return sentences.slice(0, max);
  return cleaned ? [cleaned.slice(0, 90)] : ["추가 확인 필요"];
}

function makeSlide(input: {
  slideNo: number;
  slideType: string;
  title: string;
  bullets: string[];
  speakerNotes: string;
  subtitle?: string;
  visualHint: string;
  layout: string;
}): BusinessPlanPptSlide {
  return {
    slideNo: input.slideNo,
    slideType: input.slideType,
    title: input.title,
    subtitle: input.subtitle,
    bullets: input.bullets.slice(0, 4),
    speakerNotes: input.speakerNotes,
    visualHint: input.visualHint,
    layout: input.layout,
  };
}

export function buildBusinessPlanPptOutline(text: string): BusinessPlanPptOutline {
  const sections = sectionContentMap(text);
  const overview = sections.get("overview") ?? "";
  const problem = sections.get("problem") ?? "";
  const customer = sections.get("customer") ?? "";
  const market = sections.get("market") ?? "";
  const product = sections.get("product") ?? "";
  const value = sections.get("value_proposition") ?? "";
  const differentiation = sections.get("differentiation") ?? "";
  const revenue = sections.get("revenue") ?? "";
  const activities = sections.get("activities") ?? "";
  const operation = sections.get("operation") ?? "";
  const channels = sections.get("channels") ?? "";
  const cost = sections.get("cost") ?? "";
  const metrics = sections.get("metrics") ?? "";
  const risk = sections.get("risk") ?? "";
  const timeline = sections.get("timeline") ?? "";
  const openItems = sections.get("open_items") ?? "";

  const slides = [
    makeSlide({
      slideNo: 1,
      slideType: "TITLE_SUMMARY",
      title: "사업 개요",
      subtitle: "Executive Summary",
      bullets: bulletsFromText(overview, 3),
      speakerNotes: "첫 장에서는 사업의 목적, 고객, 제공 가치를 한 문장씩만 설명합니다.",
      visualHint: "simple icon + 2-column summary",
      layout: "clean-left-title-right-points",
    }),
    makeSlide({
      slideNo: 2,
      slideType: "PROBLEM_CUSTOMER",
      title: "문제와 고객",
      bullets: [...bulletsFromText(problem, 2), ...bulletsFromText(customer, 2)],
      speakerNotes: "문제가 누구에게 얼마나 반복되는지, 고객군이 실제 구매자인지 구분해 설명합니다.",
      visualHint: "two-column problem/customer split",
      layout: "two-column-comparison",
    }),
    makeSlide({
      slideNo: 3,
      slideType: "MARKET_ASSUMPTION",
      title: "시장/수요 가정",
      bullets: bulletsFromText(market, 4),
      speakerNotes: "시장 규모를 단정하지 말고 수요를 어떻게 검증할지 중심으로 발표합니다.",
      visualHint: "market funnel with validation checkpoints",
      layout: "left-message-right-funnel",
    }),
    makeSlide({
      slideNo: 4,
      slideType: "PRODUCT_SERVICE",
      title: "제품/서비스",
      bullets: bulletsFromText(product, 4),
      speakerNotes: "MVP 기준의 핵심 기능과 고객 사용 흐름을 설명합니다.",
      visualHint: "product flow with three restrained steps",
      layout: "horizontal-process",
    }),
    makeSlide({
      slideNo: 5,
      slideType: "VALUE_PROPOSITION",
      title: "핵심 가치 제안",
      bullets: bulletsFromText(value, 4),
      speakerNotes: "고객이 줄일 수 있는 시간, 비용, 실수, 판단 부담을 지표로 연결합니다.",
      visualHint: "large value statement with supporting metrics",
      layout: "hero-statement-with-bullets",
    }),
    makeSlide({
      slideNo: 6,
      slideType: "DIFFERENTIATION",
      title: "차별화 요소",
      bullets: bulletsFromText(differentiation, 4),
      speakerNotes: "경쟁 대안 대비 검증 가능한 차이만 제시합니다.",
      visualHint: "subtle comparison matrix",
      layout: "matrix-lite",
    }),
    makeSlide({
      slideNo: 7,
      slideType: "REVENUE_MODEL",
      title: "수익 모델",
      bullets: bulletsFromText(revenue, 4),
      speakerNotes: "과금 방식, 가격 기준, 반복 매출 가능성을 구분해 설명합니다.",
      visualHint: "revenue stream diagram",
      layout: "three-part-business-model",
    }),
    makeSlide({
      slideNo: 8,
      slideType: "EXECUTION_OPERATION",
      title: "실행 및 운영 계획",
      bullets: [...bulletsFromText(activities, 2), ...bulletsFromText(operation, 2)],
      speakerNotes: "실행 단계, 담당 역할, 운영 프로세스를 한 장에서 연결합니다.",
      visualHint: "timeline plus role lanes",
      layout: "timeline-with-roles",
    }),
    makeSlide({
      slideNo: 9,
      slideType: "GO_TO_MARKET",
      title: "마케팅/영업 채널",
      bullets: bulletsFromText(channels, 4),
      speakerNotes: "초기 고객이 있는 채널과 전환 기준을 중심으로 설명합니다.",
      visualHint: "channel map with conversion path",
      layout: "channel-map",
    }),
    makeSlide({
      slideNo: 10,
      slideType: "COST_METRICS",
      title: "비용 구조와 성과 지표",
      bullets: [...bulletsFromText(cost, 2), ...bulletsFromText(metrics, 2)],
      speakerNotes: "비용은 항목으로, 성과는 측정 지표로 제시합니다.",
      visualHint: "cost blocks and metric row",
      layout: "split-cost-metrics",
    }),
    makeSlide({
      slideNo: 11,
      slideType: "RISK_RESPONSE",
      title: "리스크 및 대응",
      bullets: bulletsFromText(risk, 4),
      speakerNotes: "고객 검증, 데이터 품질, 비용, 운영, 경쟁 리스크와 대응을 함께 말합니다.",
      visualHint: "risk table with response column",
      layout: "risk-response-table",
    }),
    makeSlide({
      slideNo: 12,
      slideType: "TIMELINE_OPEN_ITEMS",
      title: "추진 일정 및 확인 항목",
      bullets: [...bulletsFromText(timeline, 2), ...bulletsFromText(openItems, 2)],
      speakerNotes: "확정되지 않은 수치와 일정은 추가 확인 항목으로 남긴다고 설명합니다.",
      visualHint: "milestone line with open-items sidebar",
      layout: "timeline-plus-sidebar",
    }),
  ];

  return {
    deckTitle: "사업계획서 발표 자료",
    recommendedFormat: "WIDE_16_9",
    designStyle: "Clean business deck, white background, deep navy text, violet accent, one message per slide.",
    designTokens: {
      format: "WIDE_16_9",
      background: "#FFFFFF",
      textPrimary: "#0F172A",
      textSecondary: "#64748B",
      accent: "#7C3AED",
      border: "#E2E8F0",
      fontTitle: 34,
      fontBody: 18,
      radius: 8,
      spacing: 24,
    },
    slides,
  };
}

export function scoreBusinessPlan(text: string, targetLength?: number): BusinessPlanSummary {
  const normalized = normalizeText(text);
  const missingSections = businessPlanSections
    .filter((section) => !section.markers.some((marker) => normalized.includes(marker)))
    .map((section) => section.title);
  const structureScore = Math.max(0, 100 - missingSections.length * 7);
  const executionScore = scoreByCoverage(normalized, ["실행", "단계", "담당", "완료 기준", "산출물", "MVP", "핵심 활동"], 48, 8);
  const evidenceAssumptionScore = scoreByCoverage(normalized, ["근거", "검증", "가정", "추가 확인 필요", "측정", "자료", "지표"], 48, 8);
  const revenueModelScore = scoreByCoverage(normalized, ["수익", "과금", "가격", "구독", "매출", "반복 매출", "수익 흐름"], 42, 9);
  const riskResponseScore = scoreByCoverage(normalized, ["리스크", "대응", "파일럿", "품질", "비용", "검증", "경쟁"], 48, 8);
  const sentenceClarityScore = Math.min(100, Math.max(60, 95 - (normalized.match(/중요한 역할|큰 성장|성공할 것|압도적|강력한 경쟁력/g)?.length ?? 0) * 9));

  const riskFlags: string[] = [];
  if (missingSections.length) riskFlags.push(`누락 섹션 ${missingSections.length}개`);
  if (!hasAny(normalized, ["[추가 확인 필요", "[가정 필요", "근거", "검증"])) {
    riskFlags.push("근거가 부족한 항목을 표시하지 않았습니다.");
  }
  if (!hasAny(normalized, ["리스크", "대응"])) {
    riskFlags.push("리스크와 대응 방안이 약합니다.");
  }
  if (!hasAny(normalized, ["수익", "과금", "가격", "매출"])) {
    riskFlags.push("수익 모델이 불명확합니다.");
  }
  if (/성공할 것이다|보장|투자 유치 확정|매출 확정|성공 확정|도입 확정|압도적|무조건|큰 성장/.test(normalized)) {
    riskFlags.push("사업계획서에 과장 또는 확정 표현이 남아 있습니다.");
  }
  if (hasUnsupportedNumber(normalized)) {
    riskFlags.push("근거 확인이 필요한 수치가 남아 있을 수 있습니다.");
  }
  if (targetLength) {
    const ratio = normalized.length / targetLength;
    if (ratio < 0.9 || ratio > 1.1) {
      riskFlags.push(`목표 글자수 90~110% 범위를 벗어났습니다. 현재 ${normalized.length}자입니다.`);
    }
  }

  const rawScore = Math.round(
    structureScore * 0.25
    + executionScore * 0.2
    + evidenceAssumptionScore * 0.2
    + revenueModelScore * 0.15
    + riskResponseScore * 0.1
    + sentenceClarityScore * 0.1,
  );

  let businessPlanScore = rawScore;
  if (missingSections.length) businessPlanScore = Math.min(businessPlanScore, 72);
  if (hasUnsupportedNumber(normalized)) businessPlanScore = Math.min(businessPlanScore, 68);
  if (!hasAny(normalized, ["리스크", "대응"])) businessPlanScore = Math.min(businessPlanScore, 80);
  if (!hasAny(normalized, ["수익", "과금", "가격", "매출"])) businessPlanScore = Math.min(businessPlanScore, 85);
  if (targetLength) {
    const ratio = normalized.length / targetLength;
    if (ratio < 0.9 || ratio > 1.1) businessPlanScore = Math.min(businessPlanScore, 85);
  }

  const criticalRisk = missingSections.length > 0 || hasUnsupportedNumber(normalized);
  const reasons = [
    `사업 구조 완성도 ${structureScore}/100`,
    `실행 가능성 ${executionScore}/100`,
    `근거/가정 명확성 ${evidenceAssumptionScore}/100`,
    `수익 모델 명확성 ${revenueModelScore}/100`,
    `리스크 대응 ${riskResponseScore}/100`,
    riskFlags.length ? `보완 필요: ${riskFlags.slice(0, 3).join(", ")}` : "필수 섹션과 검증 항목이 안정적으로 포함되었습니다.",
  ];

  return {
    businessPlanScore,
    structureScore,
    executionScore,
    evidenceAssumptionScore,
    revenueModelScore,
    riskResponseScore,
    sentenceClarityScore,
    missingSections,
    riskFlags,
    criticalRisk,
    reasons,
    pptOutline: buildBusinessPlanPptOutline(normalized),
  };
}
