import { getDocumentAnalysis } from "@/services/documentService";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getDocumentAnalysis(id);

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="mx-auto max-w-4xl px-5 py-10">
        <h1 className="text-3xl font-semibold text-slate-950">최종 문서</h1>
        <pre className="mt-6 whitespace-pre-wrap rounded-md border border-slate-200 bg-white p-5 text-sm leading-7 text-slate-800">
          {result?.document.finalText ?? "아직 최종 문서가 생성되지 않았습니다."}
        </pre>
      </section>
    </main>
  );
}
