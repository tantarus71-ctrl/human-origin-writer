import { Heart, Sparkles, Wand2 } from "lucide-react";
import type { DashboardScores } from "@/types/analysis";
import { AiDetectingScoreCard } from "./AiDetectingScoreCard";
import { ScoreCard } from "./ScoreCard";
import { ScoreDeltaPanel } from "./ScoreDeltaPanel";

type MinimalDashboardBarProps = {
  scores: DashboardScores;
  aiDetectingAfter?: number;
  aiDetectingSecondAfter?: number;
  humanOriginAfter?: number;
  humanOriginSecondAfter?: number;
  rewriteQualitySecondAfter?: number;
  meaningPreservationAfter?: number;
  aiReasons?: string[];
  humanReasons?: string[];
  rewriteReasons?: string[];
};

export function MinimalDashboardBar({
  scores,
  aiDetectingAfter,
  aiDetectingSecondAfter,
  humanOriginAfter,
  humanOriginSecondAfter,
  rewriteQualitySecondAfter,
  meaningPreservationAfter,
  aiReasons = [],
  humanReasons = [],
  rewriteReasons = [],
}: MinimalDashboardBarProps) {
  const meaning = meaningPreservationAfter ?? scores.meaningPreservationScore ?? 91;
  const rewriteQuality = rewriteQualitySecondAfter ?? scores.rewriteQualityScore ?? humanOriginAfter ?? scores.humanOriginScore;

  return (
    <div className="mt-5 grid gap-3 xl:grid-cols-[1.25fr_1fr]">
      <AiDetectingScoreCard
        score={scores.aiDetectingScore}
        afterScore={aiDetectingSecondAfter ?? aiDetectingAfter}
        riskLevel={scores.riskLevel}
        reasons={aiReasons}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <ScoreCard
          label="Human-Origin Score"
          value={humanOriginSecondAfter ?? humanOriginAfter ?? scores.humanOriginScore}
          helper="근거, 경험, 정서 반영도"
          icon={Heart}
          tone="emerald"
          dataKey="human"
          reasons={humanReasons}
        />
        <ScoreCard
          label="Meaning Preservation"
          value={meaning}
          helper="원문 의미 보존 점수"
          icon={Sparkles}
          tone="blue"
          dataKey="meaning"
          reasons={rewriteReasons.slice(0, 1)}
        />
      </div>
      <div className="grid gap-3 xl:col-span-2 lg:grid-cols-[1fr_1fr]">
        <ScoreDeltaPanel
          aiDetectingBefore={scores.aiDetectingScore}
          aiDetectingAfter={aiDetectingAfter}
          aiDetectingSecondAfter={aiDetectingSecondAfter}
          humanOriginBefore={scores.humanOriginScore}
          humanOriginAfter={humanOriginAfter}
          humanOriginSecondAfter={humanOriginSecondAfter}
        />
        <ScoreCard
          label="Rewrite Quality Score"
          value={rewriteQuality}
          helper="재작성 품질과 사용자 입력 반영"
          icon={Wand2}
          tone="violet"
          dataKey="rewrite"
          reasons={rewriteReasons}
        />
      </div>
    </div>
  );
}
