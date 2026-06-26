import type { HumanOriginSentence } from "@/types/sentence";
import { HighlightedSentence, patternLabel } from "./HighlightedSentence";
import { ProblemTypeBadge } from "./ProblemTypeBadge";
import { ScoreBadge } from "./ScoreBadge";

export function SentenceAnalysisCard({ sentence }: { sentence: HumanOriginSentence }) {
  return (
    <article className="rounded-md border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-2">
        <ScoreBadge label="AI 패턴" score={sentence.aiPatternScore} />
        <ScoreBadge label="수정 필요" score={sentence.editNecessityScore} />
        <span className="text-xs font-medium text-slate-500">{sentence.status}</span>
      </div>

      <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-3 py-3">
        <HighlightedSentence
          text={sentence.originalText}
          patterns={sentence.patterns}
          className="text-base leading-8 text-slate-950"
        />
      </div>

      {sentence.patterns.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {sentence.patterns.map((pattern) => (
            <span key={pattern.id} className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600">
              {pattern.matchedText}: {patternLabel(pattern.patternType)}
            </span>
          ))}
        </div>
      ) : null}

      {sentence.problems.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {sentence.problems.map((problem) => (
            <ProblemTypeBadge key={problem} value={problem} />
          ))}
        </div>
      ) : null}

      {sentence.questions.length ? (
        <div className="mt-4 grid gap-2">
          {sentence.questions.map((question) => (
            <p key={question.id} className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">
              {question.questionText}
            </p>
          ))}
        </div>
      ) : null}
    </article>
  );
}
