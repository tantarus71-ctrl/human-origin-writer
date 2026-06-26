import type { LucideIcon } from "lucide-react";

type ScoreCardProps = {
  label: string;
  value: number | string;
  helper?: string;
  icon: LucideIcon;
  tone?: "violet" | "blue" | "emerald";
  dataKey?: string;
  reasons?: string[];
};

const tones = {
  violet: "bg-violet-100 text-violet-700",
  blue: "bg-blue-100 text-blue-700",
  emerald: "bg-emerald-100 text-emerald-700",
};

export function ScoreCard({ label, value, helper, icon: Icon, tone = "violet", dataKey, reasons = [] }: ScoreCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${tones[tone]}`}>
          <Icon size={17} />
        </span>
        <span className="text-sm font-semibold text-slate-600">{label}</span>
      </div>
      <div className="mt-3 flex items-end gap-2">
        <strong data-ho-score={dataKey} className="text-2xl font-bold text-slate-950">{value}</strong>
        {typeof value === "number" ? <span className="pb-1 text-sm font-medium text-slate-400">/ 100</span> : null}
      </div>
      {helper ? <p className="mt-1 text-xs leading-5 text-slate-400">{helper}</p> : null}
      <ul data-ho-score-reasons={dataKey} className="mt-2 grid gap-1 text-xs leading-5 text-slate-500">
        {reasons.slice(0, 3).map((reason) => (
          <li key={reason}>· {reason}</li>
        ))}
      </ul>
    </div>
  );
}
