import pptxgen from "pptxgenjs";
import type { BusinessPlanPptOutline, BusinessPlanPptSlide } from "@/engines/office/businessPlanBuilder";

function cleanHex(value: string) {
  return value.replace("#", "");
}

function addFooter(slide: pptxgen.Slide, slideNo: number, tokens: BusinessPlanPptOutline["designTokens"]) {
  slide.addShape("line", {
    x: 0.6,
    y: 6.95,
    w: 12.1,
    h: 0,
    line: { color: cleanHex(tokens.border), width: 0.7 },
  });
  slide.addText(`Human-Origin Business Plan · ${String(slideNo).padStart(2, "0")}`, {
    x: 0.6,
    y: 7.05,
    w: 5.5,
    h: 0.18,
    fontSize: 8,
    color: cleanHex(tokens.textSecondary),
    margin: 0,
  });
}

function addAccent(slide: pptxgen.Slide, tokens: BusinessPlanPptOutline["designTokens"]) {
  slide.addShape("rect", {
    x: 0,
    y: 0,
    w: 0.12,
    h: 7.5,
    fill: { color: cleanHex(tokens.accent) },
    line: { color: cleanHex(tokens.accent), transparency: 100 },
  });
}

function addBullets(slide: pptxgen.Slide, bullets: string[], tokens: BusinessPlanPptOutline["designTokens"], x: number, y: number, w: number, h: number) {
  slide.addText(bullets.map((bullet) => `• ${bullet}`).join("\n"), {
    x,
    y,
    w,
    h,
    fontSize: tokens.fontBody,
    color: cleanHex(tokens.textPrimary),
    breakLine: false,
    fit: "shrink",
    paraSpaceAfter: 8,
    valign: "top",
    margin: 0.05,
  });
}

function addSlideChrome(ppt: pptxgen, item: BusinessPlanPptSlide, outline: BusinessPlanPptOutline) {
  const tokens = outline.designTokens;
  const slide = ppt.addSlide();
  slide.background = { color: cleanHex(tokens.background) };
  addAccent(slide, tokens);

  slide.addText(item.title, {
    x: 0.65,
    y: 0.55,
    w: 7.8,
    h: 0.55,
    fontFace: "Aptos Display",
    fontSize: tokens.fontTitle,
    bold: true,
    color: cleanHex(tokens.textPrimary),
    margin: 0,
    fit: "shrink",
  });

  slide.addText(item.subtitle || item.slideType, {
    x: 0.67,
    y: 1.13,
    w: 6.2,
    h: 0.22,
    fontSize: 9,
    bold: true,
    color: cleanHex(tokens.accent),
    margin: 0,
    fit: "shrink",
  });

  return slide;
}

function renderTitleSummary(ppt: pptxgen, item: BusinessPlanPptSlide, outline: BusinessPlanPptOutline) {
  const tokens = outline.designTokens;
  const slide = addSlideChrome(ppt, item, outline);
  slide.addShape("roundRect", {
    x: 8.55,
    y: 0.78,
    w: 3.55,
    h: 4.85,
    rectRadius: 0.08,
    fill: { color: "F8FAFC" },
    line: { color: cleanHex(tokens.border), width: 0.8 },
  });
  slide.addText("PPT-ready", {
    x: 9.0,
    y: 1.35,
    w: 2.7,
    h: 0.28,
    fontSize: 14,
    bold: true,
    color: cleanHex(tokens.accent),
    align: "center",
    margin: 0,
  });
  slide.addText(item.visualHint, {
    x: 9.02,
    y: 1.88,
    w: 2.68,
    h: 0.85,
    fontSize: 15,
    color: cleanHex(tokens.textPrimary),
    align: "center",
    valign: "middle",
    fit: "shrink",
    margin: 0.05,
  });
  addBullets(slide, item.bullets, tokens, 0.85, 1.8, 7.1, 3.7);
  addFooter(slide, item.slideNo, tokens);
  return slide;
}

function renderSplitSlide(ppt: pptxgen, item: BusinessPlanPptSlide, outline: BusinessPlanPptOutline) {
  const tokens = outline.designTokens;
  const slide = addSlideChrome(ppt, item, outline);
  slide.addShape("roundRect", {
    x: 0.8,
    y: 1.75,
    w: 5.65,
    h: 4.55,
    rectRadius: 0.06,
    fill: { color: "FFFFFF" },
    line: { color: cleanHex(tokens.border), width: 0.8 },
  });
  slide.addShape("roundRect", {
    x: 6.75,
    y: 1.75,
    w: 5.35,
    h: 4.55,
    rectRadius: 0.06,
    fill: { color: "FAF5FF" },
    line: { color: "E9D5FF", width: 0.8 },
  });
  addBullets(slide, item.bullets.slice(0, 2), tokens, 1.1, 2.1, 4.95, 3.6);
  addBullets(slide, item.bullets.slice(2), tokens, 7.05, 2.1, 4.65, 3.6);
  addFooter(slide, item.slideNo, tokens);
  return slide;
}

function renderDefaultSlide(ppt: pptxgen, item: BusinessPlanPptSlide, outline: BusinessPlanPptOutline) {
  const tokens = outline.designTokens;
  const slide = addSlideChrome(ppt, item, outline);
  addBullets(slide, item.bullets, tokens, 0.85, 1.8, 7.65, 4.3);
  slide.addShape("roundRect", {
    x: 9.05,
    y: 1.75,
    w: 2.8,
    h: 2.1,
    rectRadius: 0.05,
    fill: { color: "F8FAFC" },
    line: { color: cleanHex(tokens.border), width: 0.8 },
  });
  slide.addText(item.layout, {
    x: 9.3,
    y: 2.08,
    w: 2.3,
    h: 0.55,
    fontSize: 13,
    bold: true,
    color: cleanHex(tokens.textPrimary),
    align: "center",
    fit: "shrink",
    margin: 0,
  });
  slide.addText(item.visualHint, {
    x: 9.3,
    y: 2.85,
    w: 2.3,
    h: 0.55,
    fontSize: 9,
    color: cleanHex(tokens.textSecondary),
    align: "center",
    fit: "shrink",
    margin: 0,
  });
  addFooter(slide, item.slideNo, tokens);
  return slide;
}

export async function generateBusinessPlanPptx(outline: BusinessPlanPptOutline) {
  const ppt = new pptxgen();
  ppt.defineLayout({ name: "LAYOUT_WIDE", width: 13.333, height: 7.5 });
  ppt.layout = "LAYOUT_WIDE";
  ppt.author = "Human-Origin Writing System";
  ppt.company = "HUMANAI";
  ppt.subject = outline.deckTitle;
  ppt.title = outline.deckTitle;
  ppt.theme = {
    headFontFace: "Aptos Display",
    bodyFontFace: "Aptos",
  };

  for (const slide of outline.slides) {
    let renderedSlide: pptxgen.Slide;
    if (slide.slideType === "TITLE_SUMMARY") {
      renderedSlide = renderTitleSummary(ppt, slide, outline);
    } else if (["PROBLEM_CUSTOMER", "COST_METRICS", "TIMELINE_OPEN_ITEMS"].includes(slide.slideType)) {
      renderedSlide = renderSplitSlide(ppt, slide, outline);
    } else {
      renderedSlide = renderDefaultSlide(ppt, slide, outline);
    }
    if (typeof renderedSlide.addNotes === "function") {
      renderedSlide.addNotes(itemNotes(slide));
    }
  }

  const output = await ppt.write({ outputType: "arraybuffer" });
  return toBuffer(output);
}

async function toBuffer(output: string | Blob | Uint8Array | ArrayBuffer) {
  if (output instanceof ArrayBuffer) return Buffer.from(output);
  if (output instanceof Uint8Array) {
    return Buffer.from(output);
  }
  if (typeof Blob !== "undefined" && output instanceof Blob) {
    return Buffer.from(await output.arrayBuffer());
  }
  if (typeof output === "string") return Buffer.from(output);
  throw new Error("Unsupported PPTX output type.");
}

function itemNotes(slide: BusinessPlanPptSlide) {
  return [
    `Slide ${slide.slideNo}: ${slide.title}`,
    slide.speakerNotes,
    `Layout: ${slide.layout}`,
    `Visual hint: ${slide.visualHint}`,
  ].join("\n");
}
