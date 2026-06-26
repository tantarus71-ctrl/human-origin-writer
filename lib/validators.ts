import { z } from "zod";

export const analyzeDocumentSchema = z.object({
  transformMode: z.enum(["OFFICE", "LITERARY"]).optional(),
  text: z.string().min(10, "분석할 문서를 10자 이상 입력해주세요."),
  documentType: z.enum([
    "business_report",
    "proposal",
    "assignment",
    "blog_post",
    "research_note",
    "email",
    "presentation",
    "business_plan",
    "official_document",
    "official_letter",
    "marketing_copy",
    "poetry",
    "prose",
    "essay",
    "fiction",
    "short_fiction",
    "short_story",
    "memoir",
    "diary",
    "monologue",
  ]),
  targetTone: z.enum([
    "professional",
    "professional_natural",
    "academic",
    "persuasive",
    "plain",
    "concise",
    "polite",
    "report",
    "proposal",
    "calm",
    "lyrical",
    "sharp",
    "confessional",
    "dry",
  ]),
  literaryOptions: z.object({
    emotion: z.string().optional(),
    style: z.string().optional(),
    focus: z.array(z.string()).optional(),
  }).optional(),
  title: z.string().optional(),
});

export const answerSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().optional(),
      answerText: z.string().min(1),
      inputType: z.string().optional(),
    }),
  ),
});

export const rewriteSchema = z.object({
  mode: z.enum(["minimal", "balanced", "strong"]).default("balanced"),
});
