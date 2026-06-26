import type { AiDetectingRiskLevel } from "@/types/analysis";

const badgeTone: Record<AiDetectingRiskLevel, string> = {
  LOW: "border-emerald-200 bg-emerald-50 text-emerald-700",
  MEDIUM: "border-sky-200 bg-sky-50 text-sky-700",
  HIGH: "border-amber-200 bg-amber-50 text-amber-700",
  RISK: "border-orange-200 bg-orange-50 text-orange-700",
  CRITICAL: "border-red-200 bg-red-50 text-red-700",
};

export function RiskLevelBadge({ level }: { level: AiDetectingRiskLevel }) {
  return (
    <span className={`inline-flex h-7 items-center rounded-full border px-3 text-xs font-semibold ${badgeTone[level]}`}>
      {level}
    </span>
  );
}
