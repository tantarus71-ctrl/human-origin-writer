import { AnalysisSummary } from "@/components/AnalysisSummary";
import { SentenceAnalysisCard } from "@/components/SentenceAnalysisCard";
import { getDocumentAnalysis } from "@/services/documentService";

export default async function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getDocumentAnalysis(id);

  if (!result) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <p className="text-slate-700">문서를 찾을 수 없습니다.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="mx-auto grid max-w-5xl gap-6 px-5 py-10">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Analysis</p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">문장별 Human-Origin 분석</h1>
        </div>
        <AnalysisSummary summary={result.summary} />
        <div className="grid gap-4">
          {result.sentences.map((sentence) => (
            <SentenceAnalysisCard key={sentence.id} sentence={sentence} />
          ))}
        </div>
      </section>
    </main>
  );
}
