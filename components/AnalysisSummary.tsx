import type { AnalysisSummary as Summary } from "@/types/analysis";

export function AnalysisSummary({ summary }: { summary: Summary }) {
  const items = [
    ["문장", summary.totalSentences],
    ["고위험", summary.highRiskSentences],
    ["필요 답변", summary.requiredInputs],
    ["완료 답변", summary.completedInputs],
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-md border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
        </div>
      ))}
    </div>
  );
}
