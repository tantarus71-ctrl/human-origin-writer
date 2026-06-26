import { ShieldAlert } from "lucide-react";
import type { AiDetectingRiskLevel } from "@/types/analysis";
import { RiskLevelBadge } from "./RiskLevelBadge";

type AiDetectingScoreCardProps = {
  score: number;
  afterScore?: number;
  riskLevel: AiDetectingRiskLevel;
  reasons?: string[];
};

export function AiDetectingScoreCard({ score, afterScore, riskLevel, reasons = [] }: AiDetectingScoreCardProps) {
  const currentScore = afterScore ?? score;
  const width = `${Math.max(4, Math.min(100, currentScore))}%`;

  return (
    <div className="rounded-lg border border-violet-200 bg-[linear-gradient(145deg,#ffffff_0%,#fbf8ff_100%)] px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-700">
            <ShieldAlert size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-700">AI Detecting Score</p>
            <p className="mt-0.5 text-xs text-slate-400">AI 문장 패턴 의심도</p>
          </div>
        </div>
        <span data-ho-ai-risk>
          <RiskLevelBadge level={riskLevel} />
        </span>
      </div>

      <div className="mt-4 flex items-end gap-2">
        <strong data-ho-score-ai-before className="text-3xl font-bold text-slate-950">{currentScore}</strong>
        <strong data-ho-score-ai-current className="hidden">{currentScore}</strong>
        <span className="pb-1 text-sm font-medium text-slate-400">/ 100</span>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div data-ho-score-ai-bar className="h-full rounded-full bg-violet-600" style={{ width }} />
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        AI 작성 확정이 아니라 AI 문장 패턴 의심도입니다.
      </p>
      <ul data-ho-score-reasons="ai" className="mt-2 grid gap-1 text-xs leading-5 text-slate-500">
        {reasons.slice(0, 4).map((reason) => (
          <li key={reason}>· {reason}</li>
        ))}
      </ul>
    </div>
  );
}
