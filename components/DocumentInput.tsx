"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BriefcaseBusiness, FileText, PenLine, Sparkles } from "lucide-react";
import type { TransformMode } from "@/types/document";

const officeDocumentTypes = [
  { value: "business_report", label: "보고서" },
  { value: "proposal", label: "제안서" },
  { value: "assignment", label: "과제" },
  { value: "email", label: "이메일" },
  { value: "business_plan", label: "사업계획서" },
  { value: "official_document", label: "공문" },
  { value: "presentation", label: "발표문" },
  { value: "marketing_copy", label: "마케팅 문안" },
];

const literaryDocumentTypes = [
  { value: "poetry", label: "시" },
  { value: "prose", label: "산문" },
  { value: "essay", label: "에세이" },
  { value: "fiction", label: "소설" },
  { value: "short_story", label: "단편소설" },
  { value: "memoir", label: "회고문" },
  { value: "diary", label: "일기체" },
  { value: "monologue", label: "독백체" },
];

const officeTones = [
  { value: "professional", label: "전문적으로" },
  { value: "concise", label: "간결하게" },
  { value: "persuasive", label: "설득력 있게" },
  { value: "polite", label: "공손하게" },
  { value: "report", label: "보고서체" },
  { value: "proposal", label: "제안서체" },
];

const literaryStyles = [
  { value: "calm", label: "담담하게" },
  { value: "lyrical", label: "서정적으로" },
  { value: "sharp", label: "날카롭게" },
  { value: "confessional", label: "고백적으로" },
  { value: "dry", label: "건조하게" },
];

const emotions = [
  { value: "loneliness", label: "외로움" },
  { value: "longing", label: "그리움" },
  { value: "loss", label: "상실" },
  { value: "recovery", label: "회복" },
  { value: "anxiety", label: "불안" },
  { value: "quiet", label: "고요" },
  { value: "hope", label: "희망" },
];

const literaryFocus = [
  { value: "sensory_detail", label: "감각 묘사" },
  { value: "scene", label: "장면화" },
  { value: "rhythm", label: "문장 리듬" },
  { value: "silence", label: "여백" },
  { value: "dialogue", label: "대사 자연화" },
  { value: "character_psychology", label: "인물 심리" },
];

export function DocumentInput() {
  const router = useRouter();
  const [transformMode, setTransformMode] = useState<TransformMode>("OFFICE");
  const [text, setText] = useState("");
  const [officeType, setOfficeType] = useState("business_report");
  const [literaryType, setLiteraryType] = useState("essay");
  const [targetTone, setTargetTone] = useState("professional");
  const [emotion, setEmotion] = useState("quiet");
  const [style, setStyle] = useState("calm");
  const [focus, setFocus] = useState<string[]>(["scene", "rhythm"]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const documentType = transformMode === "OFFICE" ? officeType : literaryType;
  const typeOptions = useMemo(
    () => (transformMode === "OFFICE" ? officeDocumentTypes : literaryDocumentTypes),
    [transformMode],
  );

  function toggleFocus(value: string) {
    setFocus((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    const response = await fetch("/api/documents/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transformMode,
        text,
        documentType,
        targetTone: transformMode === "OFFICE" ? targetTone : style,
        literaryOptions: transformMode === "LITERARY" ? { emotion, style, focus } : undefined,
      }),
    });

    const result = await response.json();
    setIsLoading(false);

    if (!response.ok) {
      setError(result.error ?? "분석을 시작하지 못했습니다.");
      return;
    }

    router.push(result.nextUrl);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setTransformMode("OFFICE");
            setTargetTone("professional");
          }}
          className={`flex min-h-20 items-center gap-3 rounded-md border p-4 text-left transition ${
            transformMode === "OFFICE"
              ? "border-emerald-700 bg-emerald-50 text-emerald-950"
              : "border-slate-200 bg-white text-slate-700"
          }`}
        >
          <BriefcaseBusiness size={20} />
          <span>
            <span className="block text-sm font-semibold">사무적 변환</span>
            <span className="block text-xs text-slate-500">명확성, 근거, 실행성</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTransformMode("LITERARY")}
          className={`flex min-h-20 items-center gap-3 rounded-md border p-4 text-left transition ${
            transformMode === "LITERARY"
              ? "border-emerald-700 bg-emerald-50 text-emerald-950"
              : "border-slate-200 bg-white text-slate-700"
          }`}
        >
          <PenLine size={20} />
          <span>
            <span className="block text-sm font-semibold">문학적 변환</span>
            <span className="block text-xs text-slate-500">감각, 장면, 정서, 리듬</span>
          </span>
        </button>
      </div>

      <div className="grid gap-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="documentType">
          {transformMode === "OFFICE" ? "문서 유형" : "장르"}
        </label>
        <select
          id="documentType"
          value={documentType}
          onChange={(event) =>
            transformMode === "OFFICE" ? setOfficeType(event.target.value) : setLiteraryType(event.target.value)
          }
          className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-emerald-600"
        >
          {typeOptions.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      {transformMode === "OFFICE" ? (
        <div className="grid gap-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="targetTone">
            목표 톤
          </label>
          <select
            id="targetTone"
            value={targetTone}
            onChange={(event) => setTargetTone(event.target.value)}
            className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-emerald-600"
          >
            {officeTones.map((tone) => (
              <option key={tone.value} value={tone.value}>
                {tone.label}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="grid gap-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="emotion">
              정서
            </label>
            <select
              id="emotion"
              value={emotion}
              onChange={(event) => setEmotion(event.target.value)}
              className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-emerald-600"
            >
              {emotions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="style">
              문체
            </label>
            <select
              id="style"
              value={style}
              onChange={(event) => setStyle(event.target.value)}
              className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-emerald-600"
            >
              {literaryStyles.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <span className="text-sm font-medium text-slate-700">강화 요소</span>
            <div className="grid grid-cols-2 gap-2">
              {literaryFocus.map((item) => (
                <label
                  key={item.value}
                  className="flex min-h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={focus.includes(item.value)}
                    onChange={() => toggleFocus(item.value)}
                    className="h-4 w-4 accent-emerald-700"
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="draft">
          AI 초안
        </label>
        <textarea
          id="draft"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="min-h-72 resize-y rounded-md border border-slate-300 bg-white p-4 text-sm leading-7 text-slate-950 outline-none focus:border-emerald-600"
          placeholder="분석할 초안 문서를 붙여넣으세요."
        />
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {isLoading ? <Sparkles size={17} /> : <FileText size={17} />}
        {isLoading ? "분석 중" : "분석 시작"}
      </button>
    </form>
  );
}
