type ScoreDeltaPanelProps = {
  aiDetectingBefore: number;
  aiDetectingAfter?: number;
  aiDetectingSecondAfter?: number;
  humanOriginBefore: number;
  humanOriginAfter?: number;
  humanOriginSecondAfter?: number;
};

function DeltaLine({
  label,
  before,
  after,
  secondAfter,
  positiveDirection,
  dataKey,
}: {
  label: string;
  before: number;
  after?: number;
  secondAfter?: number;
  positiveDirection: "up" | "down";
  dataKey: "ai" | "human";
}) {
  const hasAfter = typeof after === "number";
  const hasSecondAfter = typeof secondAfter === "number";
  const final = hasSecondAfter ? secondAfter : after;
  const improved = typeof final === "number" && (positiveDirection === "up" ? final >= before : final <= before);
  const valueClass = improved ? "text-emerald-600" : "text-amber-600";

  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="font-medium text-slate-500">{label}</span>
      <span data-ho-score-delta={dataKey} className="font-semibold text-slate-950">
        <span data-ho-delta-before>{before}</span>
        {hasAfter ? (
          <>
            <span className="mx-2 text-slate-300">→</span>
            <span data-ho-delta-after className={valueClass}>{after}</span>
            {hasSecondAfter ? (
              <>
                <span className="mx-2 text-slate-300">→</span>
                <span data-ho-delta-second className={valueClass}>{secondAfter}</span>
              </>
            ) : null}
          </>
        ) : (
          <span data-ho-delta-empty className="ml-2 text-slate-300">대기</span>
        )}
      </span>
    </div>
  );
}

export function ScoreDeltaPanel(props: ScoreDeltaPanelProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-950">점수 변화</h3>
        <span className="text-xs font-medium text-slate-400">Before / 1차 / 2차</span>
      </div>
      <div className="grid gap-2">
        <DeltaLine
          label="AI Detecting"
          before={props.aiDetectingBefore}
          after={props.aiDetectingAfter}
          secondAfter={props.aiDetectingSecondAfter}
          positiveDirection="down"
          dataKey="ai"
        />
        <DeltaLine
          label="Human-Origin"
          before={props.humanOriginBefore}
          after={props.humanOriginAfter}
          secondAfter={props.humanOriginSecondAfter}
          positiveDirection="up"
          dataKey="human"
        />
      </div>
    </div>
  );
}
