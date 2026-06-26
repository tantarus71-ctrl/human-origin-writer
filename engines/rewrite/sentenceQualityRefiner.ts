import type { TransformMode } from "@/types/document";

type SentenceQualityInput = {
  text: string;
  transformMode: TransformMode;
  documentType?: string;
};

function normalizeCommon(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{4,}/g, "\n\n\n")
    .replace(/([가-힣])을 떠올렸다/g, "$1를 떠올렸다")
    .replace(/([가-힣])를 바라보았다\./g, "$1를 바라보았다.")
    .replace(/중요한 역할을 한다/g, "반복되는 판단을 줄이는 기준이 된다")
    .replace(/다양한 산업 분야/g, "반복 판단이 많은 업무 현장")
    .trim();
}

function refineLiterary(text: string, documentType?: string) {
  let next = text
    .replace(/깊은 외로움/g, "불 꺼진 창가에 남은 고요")
    .replace(/나는 내 마음/g, "나는")
    .replace(/내 마음은\s*\n?여전히/g, "나는 여전히")
    .replace(/그 속에 담긴\s*\n오래된 접힌 편지/g, "그 곁에 놓인\n오래 접힌 편지")
    .replace(/그림자처럼\s*\n내 마음은/g, "그림자처럼\n나는")
    .replace(/외로움은 어둠이 아니었다\.\s*그저 나를 더 또렷하게 비추는 빛이었다\./g, "어둠은 아무 말도 하지 않았지만,\n그 침묵 때문에 마음은 더 선명해졌다.")
    .replace(/나는 한동안 같은 자리에 머물렀다\./g, "나는 한동안\n같은 자리에 서 있었다.");

  if (documentType === "poetry") {
    next = next
      .split("\n")
      .map((line) => line.trim())
      .join("\n")
      .replace(/\n{3,}/g, "\n\n");
  }

  return next;
}

function refineOffice(text: string) {
  return text
    .replace(/기여할 수 있다/g, "확인 기준을 줄 수 있다")
    .replace(/효율성을 향상시킨다/g, "반복 확인 시간을 줄인다")
    .replace(/경쟁력을 강화한다/g, "응답 속도와 처리 기준을 개선한다")
    .replace(/적극적으로 도입해야 한다/g, "적용 범위와 검토 기준을 정한 뒤 도입해야 한다")
    .replace(/중요하다\./g, "필요하다.")
    .replace(/이를 통해/g, "이 방식은")
    .replace(/따라서/g, "그래서");
}

function removeAdjacentDuplicateLines(text: string) {
  const lines = text.split("\n");
  const cleaned: string[] = [];

  for (const line of lines) {
    const previous = cleaned[cleaned.length - 1];
    if (line.trim() && previous?.trim() === line.trim()) continue;
    cleaned.push(line);
  }

  return cleaned.join("\n");
}

function removeNearDuplicateParagraphs(text: string) {
  const paragraphs = text.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const seen = new Set<string>();
  const kept: string[] = [];

  for (const paragraph of paragraphs) {
    const key = paragraph.replace(/\s+/g, "").slice(0, 42);
    if (seen.has(key)) continue;
    if (kept.some((item) => item.replace(/\s+/g, "").includes(key) || key.includes(item.replace(/\s+/g, "").slice(0, 42)))) {
      continue;
    }
    seen.add(key);
    kept.push(paragraph);
  }

  return kept.join("\n\n");
}

export function refineTopTierSentenceQuality(input: SentenceQualityInput) {
  const normalized = normalizeCommon(input.text);
  const modeRefined = input.transformMode === "LITERARY"
    ? refineLiterary(normalized, input.documentType)
    : refineOffice(normalized);

  return removeNearDuplicateParagraphs(removeAdjacentDuplicateLines(modeRefined))
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
