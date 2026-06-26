import { NextResponse } from "next/server";
import { z } from "zod";
import { generateBusinessPlanPptx } from "@/engines/export/businessPlanPptxGenerator";

export const runtime = "nodejs";

const slideSchema = z.object({
  slideNo: z.number().int().positive(),
  slideType: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  bullets: z.array(z.string()).max(4),
  speakerNotes: z.string().default(""),
  visualHint: z.string().default(""),
  layout: z.string().default("clean-business-slide"),
});

const outlineSchema = z.object({
  deckTitle: z.string().min(1).default("사업계획서 발표 자료"),
  recommendedFormat: z.literal("WIDE_16_9"),
  designStyle: z.string().default("Clean business deck"),
  designTokens: z.object({
    format: z.literal("WIDE_16_9"),
    background: z.string().default("#FFFFFF"),
    textPrimary: z.string().default("#0F172A"),
    textSecondary: z.string().default("#64748B"),
    accent: z.string().default("#7C3AED"),
    border: z.string().default("#E2E8F0"),
    fontTitle: z.number().default(34),
    fontBody: z.number().default(18),
    radius: z.number().default(8),
    spacing: z.number().default(24),
  }),
  slides: z.array(slideSchema).min(1).max(20),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = outlineSchema.safeParse(body.pptOutline ?? body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "PPT 구성 데이터가 올바르지 않습니다." }, { status: 400 });
    }

    const buffer = await generateBusinessPlanPptx(parsed.data);
    const fileName = encodeURIComponent(`${parsed.data.deckTitle}.pptx`);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename*=UTF-8''${fileName}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json({
      error: "PPTX 생성 중 오류가 발생했습니다.",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
