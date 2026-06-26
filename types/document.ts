export type DocumentStatus =
  | "DRAFT"
  | "ANALYZED"
  | "REQUIRES_INPUT"
  | "PARTIALLY_REWRITTEN"
  | "READY_TO_FINALIZE"
  | "FINALIZED"
  | "FAILED";

export type TransformMode = "OFFICE" | "LITERARY";

export type DocumentType =
  | "business_report"
  | "proposal"
  | "assignment"
  | "blog_post"
  | "research_note"
  | "email"
  | "presentation"
  | "business_plan"
  | "meeting_minutes"
  | "official_notice"
  | "official_document"
  | "official_letter"
  | "plan"
  | "rfp"
  | "customer_response"
  | "press_release"
  | "hr_document"
  | "sales_script"
  | "ir_document"
  | "operation_manual"
  | "marketing_copy"
  | "poetry"
  | "prose"
  | "essay"
  | "fiction"
  | "novel"
  | "short_fiction"
  | "short_story"
  | "memoir"
  | "review"
  | "self_intro"
  | "brand_story"
  | "emotional_blog"
  | "speech"
  | "narration"
  | "diary"
  | "monologue";

export type TargetTone =
  | "professional"
  | "professional_natural"
  | "academic"
  | "persuasive"
  | "plain"
  | "concise"
  | "polite"
  | "report"
  | "proposal"
  | "calm"
  | "lyrical"
  | "sharp"
  | "confessional"
  | "dry";

export type LiteraryOptions = {
  emotion?: string;
  style?: string;
  focus?: string[];
};

export type HumanOriginDocument = {
  id: string;
  userId?: string;
  title?: string;
  transformMode: TransformMode;
  originalText: string;
  finalText?: string;
  documentType: DocumentType;
  targetTone: TargetTone;
  documentAiScore?: number;
  humanScore?: number;
  meaningScore?: number;
  status: DocumentStatus;
  createdAt: string;
  updatedAt: string;
};
