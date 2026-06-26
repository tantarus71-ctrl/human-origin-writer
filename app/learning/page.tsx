import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Database,
  FileWarning,
  Gauge,
  Layers3,
  ListChecks,
  RefreshCw,
} from "lucide-react";
import { getLearningErrorDashboard } from "@/engines/learning/feedbackSignalAnalyzer";
import { generateLearningPerformanceReport } from "@/engines/learning/performanceReportGenerator";

export const dynamic = "force-dynamic";

type ModeRow = {
  transformMode: string;
  count: number;
};

type ErrorRow = {
  errorType: string;
  errorGroup: string;
  count: number;
};

type QueueRow = {
  candidateType: string;
  count: number;
};

function percent(value: number | null, fallback = 0) {
  return Math.max(0, Math.min(100, value ?? fallback));
}

function labelKo(value: string) {
  const labels: Record<string, string> = {
    LITERARY: "문학",
    OFFICE: "사무",
    FAILURE_CASE: "실패/개선 후보",
    GOOD_REWRITE_PAIR: "좋은 재작성 후보",
    NEUTRAL_LOG: "관찰 로그",
    COMMON: "공통",
  };
  return labels[value] ?? value;
}

function StatCard({
  title,
  value,
  detail,
  icon: Icon,
  tone = "violet",
}: {
  title: string;
  value: string | number;
  detail: string;
  icon: typeof Activity;
  tone?: "violet" | "blue" | "emerald" | "amber";
}) {
  const toneClass = {
    violet: "bg-violet-100 text-violet-700",
    blue: "bg-blue-100 text-blue-700",
    emerald: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
  }[tone];

  return (
    <article className="dashboard-card rounded-xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <strong className="mt-3 block text-3xl font-bold text-slate-950">{value}</strong>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${toneClass}`}>
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-500">{detail}</p>
    </article>
  );
}

function ScoreBar({ label, value, target }: { label: string; value: number | null; target: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-600">{label}</span>
        <strong className="text-sm text-slate-950">{value ?? "-"}</strong>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-violet-600" style={{ width: `${percent(value)}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-400">목표 {target}</p>
    </div>
  );
}

export default async function LearningPage() {
  const [dashboard, report] = await Promise.all([
    getLearningErrorDashboard(),
    generateLearningPerformanceReport(),
  ]);
  const topErrors = dashboard.topErrors as ErrorRow[];
  const byMode = dashboard.byMode as ModeRow[];
  const queueByType = dashboard.queueByType as QueueRow[];

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#fbfcff_0%,#f5f7fb_100%)]">
      <header className="border-b border-slate-200/80 bg-white/90">
        <div className="mx-auto flex min-h-24 w-full max-w-[1440px] items-center justify-between gap-4 px-6 py-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              href="/"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-violet-300 hover:text-violet-700"
              aria-label="작업실로 돌아가기"
            >
              <ArrowLeft size={19} />
            </Link>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold text-slate-950">Learning Dashboard</h1>
              <p className="mt-1 text-sm text-slate-500">
                변환 로그, 실패 원인, 데이터셋 개선 후보를 사무/문학 기준으로 추적합니다.
              </p>
            </div>
          </div>
          <Link
            href="/api/learning/error-dashboard"
            className="hidden h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-violet-300 hover:text-violet-700 sm:inline-flex"
          >
            <Database size={16} />
            API
          </Link>
        </div>
      </header>

      <section className="mx-auto w-full max-w-[1440px] px-5 py-6 sm:px-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard title="총 변환 로그" value={dashboard.totalLogs} detail="1차/2차/3차 변환 기록 누적" icon={Activity} tone="violet" />
          <StatCard title="오류 노트" value={dashboard.totalErrors} detail="자동 분류된 개선 포인트" icon={FileWarning} tone="amber" />
          <StatCard title="개선 큐" value={dashboard.totalQueue} detail="좋은 결과와 실패 결과 후보" icon={Layers3} tone="blue" />
          <StatCard title="학습 상태" value="ON" detail="변환 시 자동 로그 저장" icon={CheckCircle2} tone="emerald" />
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1.2fr]">
          <section className="dashboard-card rounded-xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">성과 지표</h2>
                <p className="mt-1 text-sm text-slate-500">최근 1,000개 로그 기준 평균</p>
              </div>
              <Gauge className="text-violet-600" size={22} />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <ScoreBar label="AI 패턴 잔류" value={report.total.aiDetectingAfterAvg} target="40 이하" />
              <ScoreBar label="Human-Origin" value={report.total.humanOriginAfterAvg} target="80 이상" />
              <ScoreBar label="의미 보존" value={report.total.meaningPreservationAvg} target="90 이상" />
              <ScoreBar label="장르 완성도" value={report.total.genreCompletionAvg} target="85 이상" />
            </div>
          </section>

          <section className="dashboard-card rounded-xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">TOP 실패 유형</h2>
                <p className="mt-1 text-sm text-slate-500">반복 오류를 Rule, Prompt, Dataset 개선 후보로 사용합니다.</p>
              </div>
              <ListChecks className="text-violet-600" size={22} />
            </div>
            <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="grid grid-cols-[1fr_120px_80px] border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-500">
                <span>오류 유형</span>
                <span>그룹</span>
                <span className="text-right">건수</span>
              </div>
              {topErrors.length ? topErrors.map((error) => (
                <div key={`${error.errorGroup}:${error.errorType}`} className="grid grid-cols-[1fr_120px_80px] items-center border-b border-slate-100 px-4 py-3 text-sm last:border-b-0">
                  <span className="font-semibold text-slate-800">{error.errorType}</span>
                  <span className="text-slate-500">{labelKo(error.errorGroup)}</span>
                  <strong className="text-right text-slate-950">{error.count}</strong>
                </div>
              )) : (
                <div className="px-4 py-8 text-center text-sm text-slate-400">아직 오류 노트가 없습니다.</div>
              )}
            </div>
          </section>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section className="dashboard-card rounded-xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">사무/문학 분포</h2>
                <p className="mt-1 text-sm text-slate-500">변환 모드별 학습 로그 누적</p>
              </div>
              <RefreshCw className="text-violet-600" size={21} />
            </div>
            <div className="mt-5 grid gap-3">
              {byMode.length ? byMode.map((mode) => (
                <div key={mode.transformMode} className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-700">{labelKo(mode.transformMode)}</span>
                    <strong className="text-sm text-slate-950">{mode.count}</strong>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-violet-600"
                      style={{ width: `${dashboard.totalLogs ? Math.round((mode.count / dashboard.totalLogs) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              )) : (
                <p className="rounded-lg border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-400">
                  아직 변환 로그가 없습니다.
                </p>
              )}
            </div>
          </section>

          <section className="dashboard-card rounded-xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">데이터셋 개선 큐</h2>
                <p className="mt-1 text-sm text-slate-500">좋은 재작성과 실패 케이스를 분리합니다.</p>
              </div>
              <Database className="text-violet-600" size={21} />
            </div>
            <div className="mt-5 grid gap-3">
              {queueByType.length ? queueByType.map((queue) => (
                <div key={queue.candidateType} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{labelKo(queue.candidateType)}</p>
                    <p className="mt-1 text-xs text-slate-400">검수 후 학습 데이터셋 후보로 승격</p>
                  </div>
                  <strong className="text-2xl font-bold text-slate-950">{queue.count}</strong>
                </div>
              )) : (
                <p className="rounded-lg border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-400">
                  아직 개선 큐가 없습니다.
                </p>
              )}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
