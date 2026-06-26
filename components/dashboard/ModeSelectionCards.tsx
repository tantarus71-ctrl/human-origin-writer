"use client";

import { BriefcaseBusiness, Check, Feather } from "lucide-react";
import type { TransformMode } from "@/types/document";

type ModeSelectionCardsProps = {
  mode: TransformMode;
  onModeChange: (mode: TransformMode) => void;
};

const modes = [
  {
    id: "OFFICE" as const,
    title: "사무적 변환",
    description: "명확성, 근거, 실행성을 중심으로 보고서와 제안서를 정리합니다.",
    icon: BriefcaseBusiness,
  },
  {
    id: "LITERARY" as const,
    title: "문학적 변환",
    description: "장면, 감각, 리듬을 중심으로 서사 산문과 소설의 결을 살립니다.",
    icon: Feather,
  },
];

export function ModeSelectionCards({ mode, onModeChange }: ModeSelectionCardsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {modes.map((item) => {
        const active = mode === item.id;
        const Icon = item.icon;

        return (
          <button
            key={item.id}
            type="button"
            data-ho-mode={item.id}
            onClick={() => onModeChange(item.id)}
            className={`flex min-h-24 items-center justify-between gap-5 rounded-xl border bg-white px-7 py-5 text-left shadow-sm transition ${
              active
                ? "border-violet-400 ring-4 ring-violet-500/10"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex min-w-0 items-center gap-6">
              <Icon size={36} className={active ? "text-violet-600" : "text-slate-400"} strokeWidth={1.8} />
              <div className="min-w-0">
                <h2 className="text-xl font-semibold text-slate-950">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p>
              </div>
            </div>
            {active ? (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
                <Check size={21} />
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
