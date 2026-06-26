import type { DocumentType, TransformMode } from "@/types/document";

const officeTypes: DocumentType[] = [
  "business_report",
  "proposal",
  "assignment",
  "email",
  "presentation",
  "business_plan",
  "meeting_minutes",
  "official_notice",
  "official_document",
  "official_letter",
  "plan",
  "rfp",
  "customer_response",
  "press_release",
  "hr_document",
  "sales_script",
  "ir_document",
  "operation_manual",
  "marketing_copy",
  "blog_post",
  "research_note",
];

const literaryTypes: DocumentType[] = [
  "poetry",
  "prose",
  "essay",
  "fiction",
  "short_fiction",
  "short_story",
  "memoir",
  "review",
  "self_intro",
  "brand_story",
  "emotional_blog",
  "speech",
  "narration",
  "diary",
  "monologue",
];

export function resolveTransformMode(documentType: DocumentType, requestedMode?: TransformMode): TransformMode {
  if (requestedMode) return requestedMode;
  if (literaryTypes.includes(documentType)) return "LITERARY";
  return "OFFICE";
}

export function isLiteraryType(documentType: DocumentType) {
  return literaryTypes.includes(documentType);
}

export function isOfficeType(documentType: DocumentType) {
  return officeTypes.includes(documentType);
}
