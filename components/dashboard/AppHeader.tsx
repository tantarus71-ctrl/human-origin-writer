import Link from "next/link";
import { Activity, Feather } from "lucide-react";

export function AppHeader() {
  return (
    <header className="border-b border-slate-200/80 bg-white/90">
      <div className="mx-auto flex min-h-28 w-full max-w-[1440px] items-center justify-between gap-5 px-6 py-6 sm:px-8">
        <div className="flex min-w-0 items-center gap-5">
          <Link
            href="/"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm shadow-violet-600/25"
            aria-label="Human-Origin Writer 홈"
          >
            <Feather size={29} strokeWidth={2.1} />
          </Link>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-normal text-slate-950 sm:text-3xl">
              Human-Origin Writing System
            </h1>
            <p className="mt-2 text-base text-slate-500">
              사람의 근거, 경험, 정서가 보이는 글쓰기 작업실
            </p>
          </div>
        </div>
        <Link
          href="/learning"
          className="hidden h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-violet-300 hover:text-violet-700 sm:inline-flex"
        >
          <Activity size={17} />
          Learning
        </Link>
      </div>
    </header>
  );
}
