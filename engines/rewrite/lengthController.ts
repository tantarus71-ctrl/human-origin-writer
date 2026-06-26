import type { TransformMode } from "@/types/document";

type LengthControlInput = {
  text: string;
  originalText: string;
  transformMode: TransformMode;
  documentType?: string;
  targetLength?: number;
  lengthMode?: "around" | "minimum" | "maximum";
};

type ExpansionContext = {
  originalText: string;
  documentType?: string;
  iteration: number;
};

function targetRange(targetLength: number, lengthMode?: "around" | "minimum" | "maximum") {
  if (lengthMode === "minimum") return { min: targetLength, max: Number.POSITIVE_INFINITY };
  if (lengthMode === "maximum") return { min: 0, max: targetLength };
  return {
    min: Math.max(1, Math.round(targetLength * 0.9)),
    max: Math.round(targetLength * 1.1),
  };
}

function trimToMax(text: string, max: number) {
  if (!Number.isFinite(max) || text.length <= max) return text.trim();

  const sliced = text.slice(0, max);
  const breakpoints = ["\n\n", "\n", ".", "!", "?", "다.", "요."];
  const bestBreak = Math.max(...breakpoints.map((point) => sliced.lastIndexOf(point)));
  const minimumUsefulBreak = Math.round(max * 0.72);

  return (bestBreak >= minimumUsefulBreak ? sliced.slice(0, bestBreak + 1) : sliced).trim();
}

function normalizeDocumentType(documentType?: string) {
  return (documentType ?? "").trim().toLowerCase();
}

function compactFingerprint(text: string) {
  return text.replace(/\s+/g, "").slice(0, 80);
}

function hasSimilarParagraph(text: string, block: string) {
  const compactText = text.replace(/\s+/g, "");
  const fingerprint = compactFingerprint(block);
  return fingerprint.length > 24 && compactText.includes(fingerprint);
}

function pick<T>(items: T[], iteration: number) {
  return items[Math.abs(iteration) % items.length];
}

function literaryExpansion({ originalText, documentType, iteration }: ExpansionContext) {
  const genre = normalizeDocumentType(documentType);
  const sceneSeed = originalText.includes("밤") || originalText.includes("하늘")
    ? "밤하늘 아래"
    : "그 장면 안에서";

  const poetry = [
    `${sceneSeed},\n빛은 멀리서만 머물고\n나는 말보다 먼저 오는 침묵을\n손끝에 얹어 보았다.\n\n외로움이라는 말은\n너무 곧게 서 있어서\n나는 그것을 창문과 빈 의자와\n늦은 숨소리로 나누어 적었다.`,
    `별빛은 대답하지 않았지만\n그 무응답 때문에\n마음은 조금 더 선명해졌다.\n\n나는 어둠을 오래 바라보다가\n내 안에서 접히던 문장 하나가\n천천히 펴지는 소리를 들었다.`,
    `밤은 넓었고\n나는 그 넓이를 다 갖지 못했다.\n\n다만 희미한 빛 한 줄이\n유리창에 오래 붙어 있어서\n무너지는 마음도\n아직은 형태를 잃지 않았다.`,
  ];

  const essay = [
    `그 장면을 오래 붙들고 있으면, 처음에는 단순한 감정처럼 보였던 것이 조금 다른 결을 드러낸다. 나는 밤하늘을 보고 있었지만 사실은 그 아래에 서 있는 나의 속도를 보고 있었는지도 모른다. 아무 일도 일어나지 않는 시간은 사람을 더 외롭게 만들기도 하지만, 동시에 그동안 미뤄 두었던 생각을 조용히 꺼내 보게 한다.`,
    `에세이에서 중요한 것은 감정을 크게 선언하는 일이 아니라, 그 감정이 어떤 순간에 생겼는지를 천천히 따라가는 일이다. 그래서 이 문장은 외로움을 설명하기보다, 차가운 공기와 멀리 있는 빛, 그리고 잠시 멈춘 몸의 감각을 통해 마음의 방향을 보여주는 쪽이 더 자연스럽다. 그런 작은 감각들이 모일 때 독자는 결론보다 먼저 경험을 느낀다.`,
    `돌이켜보면 그 밤은 특별한 사건이 있어서 기억에 남은 것이 아니었다. 오히려 아무 일도 없었기 때문에, 나는 내 마음의 빈자리를 더 분명히 볼 수 있었다. 그 빈자리는 나약함의 증거라기보다, 내가 아직 무언가를 기다리고 있다는 조용한 신호에 가까웠다.`,
    `그래서 글의 끝도 큰 교훈으로 닫을 필요는 없다. 밤하늘을 보면 외로움이 사라진다고 말하기보다, 어떤 밤은 사람이 자기 자신에게 조금 더 정직해지는 시간을 준다고 말하는 편이 낫다. 그 정도의 변화라면 과장되지 않으면서도 충분히 오래 남는다.`,
  ];

  const prose = [
    `창문은 어둠 쪽으로 조금 열려 있었다. 빛은 멀리 있었고 가까운 곳에는 말없이 눌린 공기만 남아 있었다. 마음은 그 사이를 천천히 지나가며, 무언가를 잃었다기보다 아직 이름 붙이지 못한 상태로 오래 서 있었다.`,
    `손끝에는 차가운 기운이 먼저 닿았다. 별빛은 밝다기보다 묵묵했고, 그 아래에서 시간은 조금 더 느리게 흘렀다. 설명할 수 있는 일들은 많지 않았지만, 설명되지 않는 것들이 오히려 오래 남았다.`,
    `고요는 빈자리를 크게 만든다. 그러나 그 빈자리는 상처의 모양만 하고 있지는 않았다. 오래 접어 둔 생각이 서랍 안쪽에서 천천히 밀려 나오듯, 마음도 스스로의 윤곽을 다시 만져 보고 있었다.`,
  ];

  const fiction = [
    `그는 창가에서 한참 움직이지 않았다. 방 안에는 냉장고가 낮게 우는 소리만 남아 있었고, 휴대폰 화면은 오래전에 꺼져 있었다. 누군가를 기다리는 것도 아닌데 그는 자꾸만 검은 유리창 속 자기 얼굴을 확인했다.`,
    `계단 아래에서 발소리가 멈추는 듯했지만 문은 열리지 않았다. 그는 컵에 남은 물을 마시려다 말고, 차갑게 식은 가장자리에 손가락만 대고 있었다. 이상하게도 그 작은 감각 하나가 밤의 정적을 더 선명하게 만들었다.`,
    `커튼을 조금 더 젖히자 별빛이 방 안으로 들어왔다. 그 빛은 무엇도 해결해 주지 않았지만, 적어도 그가 혼자 서 있는 자리를 숨기지는 않았다. 그는 그제야 길게 숨을 내쉬고, 아직 말하지 못한 문장을 마음속에서 천천히 읽었다.`,
  ];

  const memoir = [
    `지금도 그 밤을 떠올리면 먼저 몸의 감각이 돌아온다. 차가운 유리창, 오래 서 있어서 무거워진 발, 말할 곳을 찾지 못한 마음 같은 것들이 순서 없이 되살아난다. 그때의 나는 외로움을 설명할 말이 부족해서, 그저 하늘을 오래 바라보는 방식으로 견디고 있었다.`,
    `시간이 지난 뒤 알게 된 것은, 그 밤들이 나를 한 번에 바꾸지는 않았다는 사실이다. 다만 내가 무엇을 무서워하고 무엇을 기다리는 사람인지 조금씩 알려 주었다. 그때는 막막함이라고만 생각했지만, 이제는 그 안에 작은 버팀도 있었다는 것을 안다.`,
    `회고는 과거를 아름답게 포장하는 일이 아니라, 그때 읽지 못했던 마음을 다시 읽는 일에 가깝다. 그래서 나는 그 밤을 실패나 상처로만 기억하지 않는다. 그 안에는 흔들리면서도 무너지지 않으려 했던 나의 조용한 태도가 남아 있다.`,
  ];

  const speech = [
    `우리가 어떤 밤을 지나고 있을 때, 중요한 것은 그 밤을 부정하지 않는 일입니다. 외로움은 때로 우리를 작게 만들지만, 동시에 우리가 무엇을 소중히 여기는지 알려 줍니다. 그 감각을 지나치지 않을 때, 우리는 다음 방향을 조금 더 분명히 볼 수 있습니다.`,
  ];

  const narration = [
    `화면은 밤하늘을 천천히 비춘다. 멀리서 빛나는 별들 사이로 도시의 소음은 잦아들고, 한 사람의 시선이 오래 머문다. 그 고요 속에서 마음은 외로움보다 더 깊은 자기 이해의 방향으로 움직인다.`,
  ];

  const byGenre: Record<string, string[]> = {
    poetry,
    poem: poetry,
    essay,
    prose,
    fiction,
    novel: fiction,
    short_story: fiction,
    memoir,
    review: essay,
    self_intro: essay,
    brand_story: essay,
    emotional_blog: essay,
    diary: memoir,
    monologue: fiction,
    speech,
    narration,
  };

  return pick(byGenre[genre] ?? essay, iteration);
}

function officeExpansion({ originalText, documentType, iteration }: ExpansionContext) {
  const genre = normalizeDocumentType(documentType);
  const subject = originalText.includes("AI") ? "AI 기술" : "해당 내용";

  const common = [
    `${subject}을 실제 업무에 적용하려면 먼저 적용 범위를 좁혀야 한다. 제조, 물류, 고객 응대처럼 반복 판단이 많은 업무에서 어떤 문제가 반복되는지 확인하고, 담당자가 어떤 기준으로 결과를 검토할지 함께 정리해야 한다.`,
    `기대 효과는 과장된 표현보다 관찰 가능한 변화로 제시하는 편이 안전하다. 처리 시간이 줄어드는지, 문의 분류가 빨라지는지, 누락 항목을 다시 확인할 수 있는지처럼 검증 기준을 붙이면 문장의 설득력이 높아진다.`,
    `실행 단계도 함께 제시해야 한다. 먼저 반복 업무를 고르고, 입력 자료와 판단 기준을 정리한 뒤, 작은 범위에서 결과를 확인한다. 이후 오류 감소, 검토 시간, 고객 응답 흐름을 비교하면 효과를 더 책임 있게 설명할 수 있다.`,
    `제약 조건은 별도로 남겨야 한다. 데이터가 부족하거나 기준이 모호한 업무에서는 결과를 바로 확정하지 말고 사람이 다시 확인하는 절차가 필요하다. 이 조건을 함께 쓰면 문장이 더 현실적이고 검토 가능한 설명이 된다.`,
  ];

  const businessReport = [
    `보고서 형식에서는 배경, 현황, 문제, 원인, 개선 방향이 분리되어야 한다. 현재 어떤 업무에서 병목이 생기는지 먼저 제시하고, 그 원인이 입력 자료 부족인지 판단 기준 부재인지 확인해야 한다.`,
    `개선안은 실행 담당자가 바로 움직일 수 있을 정도로 구체화해야 한다. 적용 대상 업무, 필요한 자료, 검토 기준, 예상되는 변화, 확인 주기를 함께 제시하면 보고서의 실무성이 높아진다.`,
  ];

  const proposal = [
    `제안서에서는 상대가 겪는 문제를 먼저 좁혀야 한다. 이후 제안 내용, 실행 방식, 기대 효과, 필요한 조건을 순서대로 제시하면 단순한 설명이 아니라 검토 가능한 제안 구조가 된다.`,
    `제안의 효과는 확정적으로 말하지 않는다. 대신 어떤 지표를 확인하면 개선 여부를 판단할 수 있는지 제시해야 한다. 그래야 제안 내용이 과장되지 않고 실행 가능한 수준으로 유지된다.`,
  ];

  const email = [
    `이메일에서는 첫 문장에 목적을 분명히 두는 것이 좋다. 요청 사항, 확인해야 할 자료, 답변이 필요한 시점, 다음 행동을 짧게 분리하면 수신자가 바로 판단할 수 있다.`,
    `본문은 길게 설명하기보다 맥락과 요청을 구분해야 한다. 필요한 경우 마지막에 확인 항목을 다시 정리해, 이후 커뮤니케이션에서 누락이 생기지 않게 한다.`,
  ];

  const meetingMinutes = [
    `회의록은 논의 내용과 결정 사항을 섞지 않는 것이 중요하다. 안건별로 주요 의견을 정리하고, 결정된 내용은 담당자와 기한을 붙여 별도로 남겨야 한다.`,
    `후속 작업은 실행 단위로 쪼개야 한다. 누가 무엇을 언제까지 확인할지 적어 두면 다음 회의에서 같은 내용을 반복하지 않고 진행 상황을 바로 점검할 수 있다.`,
  ];

  const businessPlan = [
    `사업계획서에서는 아이디어를 문장으로 늘리기보다 사업 구조로 바꾸어야 한다. 해결하려는 문제, 목표 고객, 제품 또는 서비스, 수익 모델, 실행 계획, 리스크를 각각 분리해 검토 가능하게 제시해야 한다.`,
    `시장이나 매출 수치는 원문에 없는 경우 임의로 만들지 않는다. 대신 수요 가정, 검증해야 할 지표, 추가 확인이 필요한 자료를 표시하면 계획서의 신뢰도를 유지할 수 있다.`,
    `실행 계획은 단계별로 제시한다. 초기 검증, 고객 반응 확인, 운영 방식 정리, 비용 구조 점검, 개선 반복의 순서가 보이면 사업계획서는 단순 설명이 아니라 실행 문서가 된다.`,
  ];

  const manual = [
    `운영 매뉴얼에서는 절차, 체크리스트, 예외 상황을 분리해야 한다. 사용자가 같은 순서로 따라 할 수 있도록 단계별 행동을 쓰고, 문제가 생겼을 때 확인할 기준을 함께 제시한다.`,
    `주의 사항은 마지막에 몰아넣기보다 해당 절차 옆에 붙이는 편이 좋다. 그래야 실제 업무 중 실수 가능성을 줄이고, 검토자가 위험 지점을 빠르게 확인할 수 있다.`,
  ];

  const byGenre: Record<string, string[]> = {
    business_report: businessReport,
    report: businessReport,
    proposal,
    email,
    meeting_minutes: meetingMinutes,
    official_notice: common,
    plan: common,
    business_plan: businessPlan,
    rfp: proposal,
    customer_response: common,
    press_release: common,
    hr_document: common,
    sales_script: proposal,
    ir_document: businessPlan,
    operation_manual: manual,
    assignment: businessReport,
    presentation: proposal,
  };

  return pick(byGenre[genre] ?? common, iteration);
}

function extraLiteraryExpansion({ documentType, iteration }: ExpansionContext) {
  const genre = normalizeDocumentType(documentType);
  const starts = [
    "이어지는 대목에서는",
    "조금 더 안쪽으로 들어가면",
    "장면의 초점을 바꾸면",
    "문장의 호흡을 늦추면",
    "다시 그 순간으로 돌아가면",
    "감정을 직접 말하지 않고 보면",
    "시간을 조금 뒤로 물리면",
    "마지막에 남는 것은",
  ];
  const essayBodies = [
    "그 감정은 하나의 결론이 아니라 여러 감각이 겹쳐 만들어진 상태에 가깝다. 그래서 글은 외로움을 반복해서 말하기보다, 그 외로움이 생긴 조건과 그 뒤에 따라온 생각의 변화를 보여주어야 한다.",
    "나는 그 밤을 통해 어떤 답을 얻었다기보다, 답을 서두르지 않아도 되는 시간을 얻었다. 그 태도가 글 안에 남아 있을 때 에세이는 주장보다 경험에 가까워진다.",
    "독자가 따라가야 하는 것은 사건의 크기가 아니라 생각이 움직이는 방향이다. 처음의 막막함이 어떤 관찰을 거쳐 조금 다른 이해로 옮겨 가는지 차분히 보여주는 것이 중요하다.",
  ];
  const proseBodies = [
    "사물은 말없이 제자리에 있고, 마음만 그 사이를 천천히 지나간다. 산문은 그 움직임을 설명으로 밀어붙이지 않고, 빛과 공기와 멈춘 시선의 질감으로 남긴다.",
    "풍경은 크게 변하지 않지만 바라보는 사람의 내부가 조금씩 달라진다. 그 미세한 변화가 문장의 리듬과 여백 속에서 드러날 때 산문다운 밀도가 생긴다.",
    "감각은 결론보다 먼저 도착한다. 차가운 유리, 낮은 어둠, 오래 남은 빛 같은 요소들이 마음의 상태를 대신 말하게 두면 글은 더 자연스러워진다.",
  ];
  const fictionBodies = [
    "인물은 설명 대신 행동으로 마음을 드러낸다. 창가에 서 있는 시간, 컵을 만지다 멈추는 손, 꺼진 화면을 다시 보는 시선이 갈등의 작은 움직임이 된다.",
    "소설에서는 장면이 앞으로 움직여야 한다. 누군가의 발소리, 열리지 않는 문, 말하지 못한 문장이 인물의 선택을 조금씩 밀어내며 다음 장면의 긴장을 만든다.",
    "대사는 많지 않아도 된다. 오히려 말하지 못한 대사가 방 안의 정적에 남아 있을 때, 인물의 외로움은 설명보다 선명해진다.",
  ];
  const memoirBodies = [
    "회고록은 그때의 나와 지금의 내가 동시에 있어야 한다. 당시에는 알지 못했던 마음을 지금의 시선으로 다시 읽을 때, 기억은 단순한 과거가 아니라 삶의 한 단면이 된다.",
    "그 밤의 감각은 시간이 지나도 완전히 사라지지 않는다. 차가운 공기와 오래 머문 시선은, 내가 어떤 방식으로 버티고 있었는지를 뒤늦게 알려 준다.",
    "기억은 늘 정확한 순서로 돌아오지 않는다. 먼저 몸의 감각이 오고, 그다음에 장소가 오고, 마지막에야 그때 하지 못했던 말이 천천히 모습을 드러낸다.",
  ];
  const poetryBodies = [
    "빛은 한 줄 늦게 도착하고\n나는 그 사이의 어둠을\n말없이 건너간다.\n\n아직 끝나지 않은 마음이\n창문 아래에서\n작게 숨을 고른다.",
    "외롭다고 쓰지 않아도\n빈 의자는 오래 남고\n유리창에는\n돌아오지 않는 빛이 붙어 있다.\n\n나는 그 희미함을\n한 줄씩 접어 둔다.",
  ];
  const officeLikeBodies = [
    "이 장르는 개인의 내면보다 전달 목적과 청중의 이해가 중요하다. 핵심 메시지를 먼저 정리하고, 그 메시지가 어떤 장면과 판단으로 이어지는지 자연스럽게 연결해야 한다.",
  ];

  const bodyByGenre: Record<string, string[]> = {
    poetry: poetryBodies,
    poem: poetryBodies,
    essay: essayBodies,
    prose: proseBodies,
    fiction: fictionBodies,
    novel: fictionBodies,
    short_story: fictionBodies,
    memoir: memoirBodies,
    diary: memoirBodies,
    monologue: fictionBodies,
    speech: officeLikeBodies,
    narration: proseBodies,
    review: essayBodies,
    self_intro: essayBodies,
    brand_story: essayBodies,
    emotional_blog: essayBodies,
  };

  return `${pick(starts, iteration)} ${pick(bodyByGenre[genre] ?? essayBodies, Math.floor(iteration / starts.length))}`;
}

function extraOfficeExpansion({ documentType, iteration }: ExpansionContext) {
  const genre = normalizeDocumentType(documentType);
  const starts = [
    "추가 검토 관점에서는",
    "실행 단계로 옮기면",
    "운영 기준을 붙이면",
    "검증 기준을 세우면",
    "리스크를 함께 보면",
    "담당자 관점에서는",
    "후속 관리 측면에서는",
    "문서 완성도를 높이려면",
  ];
  const businessPlan = [
    "고객 문제, 가치 제안, 수익 모델, 비용 구조가 서로 연결되어야 한다. 정보가 부족한 항목은 임의로 채우지 않고 추가 확인 필요로 남겨야 사업계획서의 신뢰도가 유지된다.",
    "실행 계획은 일정과 담당, 검증 지표를 포함해야 한다. 초기 고객 반응을 확인한 뒤 운영 방식과 비용 구조를 조정하는 흐름이 보여야 검토자가 판단할 수 있다.",
    "리스크는 시장, 고객, 운영, 비용, 품질 관점으로 나누어야 한다. 대응 방안까지 함께 쓰면 계획서가 낙관적인 설명에 머물지 않고 실제 실행 문서에 가까워진다.",
  ];
  const report = [
    "현황과 문제를 분리하고, 문제의 원인을 확인 가능한 기준으로 정리해야 한다. 개선안은 기대 효과보다 먼저 실행 조건과 검토 방법을 제시하는 편이 안정적이다.",
    "보고서 문장은 결론을 반복하기보다 판단 근거를 보강해야 한다. 자료 출처, 비교 기준, 적용 범위를 함께 적으면 문서의 설득력이 높아진다.",
  ];
  const proposal = [
    "상대의 문제를 먼저 인정하고, 제안 내용이 그 문제를 어떻게 줄이는지 설명해야 한다. 조건과 한계를 함께 쓰면 제안은 더 현실적인 선택지가 된다.",
    "기대 효과는 검증 가능한 변화로 낮추어 표현한다. 처리 시간, 오류 감소, 응답 흐름, 비용 구조처럼 확인 가능한 항목을 붙이면 과장 위험이 줄어든다.",
  ];
  const email = [
    "목적, 요청, 기한, 다음 행동을 분리하면 수신자가 바로 대응할 수 있다. 길이를 늘릴 때도 같은 요청을 반복하지 말고 필요한 배경과 확인 항목을 보완해야 한다.",
  ];
  const manual = [
    "절차는 사용자가 그대로 따라 할 수 있는 순서여야 한다. 예외 상황과 확인 기준을 같이 쓰면 실제 업무 중 판단이 흔들리는 지점을 줄일 수 있다.",
  ];
  const bodyByGenre: Record<string, string[]> = {
    business_plan: businessPlan,
    ir_document: businessPlan,
    business_report: report,
    report,
    assignment: report,
    proposal,
    rfp: proposal,
    sales_script: proposal,
    email,
    meeting_minutes: report,
    operation_manual: manual,
  };

  return `${pick(starts, iteration)} ${pick(bodyByGenre[genre] ?? report, Math.floor(iteration / starts.length))}`;
}

function appendExpansion(
  text: string,
  originalText: string,
  transformMode: TransformMode,
  documentType: string | undefined,
  iteration: number,
) {
  const context = { originalText, documentType, iteration };
  let block = transformMode === "LITERARY" ? literaryExpansion(context) : officeExpansion(context);
  let guard = 0;

  while (hasSimilarParagraph(text, block) && guard < 24) {
    guard += 1;
    block = transformMode === "LITERARY"
      ? literaryExpansion({ ...context, iteration: iteration + guard })
      : officeExpansion({ ...context, iteration: iteration + guard });
  }

  if (hasSimilarParagraph(text, block)) {
    block = transformMode === "LITERARY"
      ? extraLiteraryExpansion({ ...context, iteration: iteration + guard })
      : extraOfficeExpansion({ ...context, iteration: iteration + guard });
  }

  return `${text.trimEnd()}\n\n${block.trim()}`.trim();
}

export function applyLengthControl(input: LengthControlInput) {
  if (!input.targetLength) return input.text.trim();

  const { min, max } = targetRange(input.targetLength, input.lengthMode);
  let output = input.text.trim();

  if (output.length > max) {
    output = trimToMax(output, max);
  }

  let guard = 0;
  while (output.length < min && guard < 240) {
    const next = appendExpansion(output, input.originalText, input.transformMode, input.documentType, guard);
    if (next === output) break;

    output = next;
    if (output.length > max) {
      output = trimToMax(output, max);
      break;
    }
    guard += 1;
  }

  return trimToMax(output, max);
}
