export function ScoreBadge({ label, score }: { label: string; score?: number }) {
  const value = score ?? 0;
  const color = value >= 75 ? "bg-red-50 text-red-700" : value >= 50 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700";

  return (
    <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${color}`}>
      {label} {value}
    </span>
  );
}
