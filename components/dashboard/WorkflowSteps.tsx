import { CheckSquare, FileInput, FileText, GitCompareArrows, MessageSquareText } from "lucide-react";

const steps = [
  { label: "문서 입력", icon: FileInput },
  { label: "분석 결과", icon: FileText },
  { label: "답변 입력", icon: MessageSquareText },
  { label: "재작성 비교", icon: GitCompareArrows },
  { label: "최종 문서", icon: CheckSquare },
];

export function WorkflowSteps() {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto px-4 py-3">
      {steps.map((step, index) => {
        const isActive = index === 1;

        return (
          <div key={step.label} className="flex shrink-0 items-center gap-2">
            <div
              className={`inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium ${
                isActive ? "bg-blue-50 text-blue-700" : "text-slate-500"
              }`}
            >
              <step.icon size={16} />
              <span>
                {index + 1}. {step.label}
              </span>
            </div>
            {index < steps.length - 1 ? <span className="text-slate-300">/</span> : null}
          </div>
        );
      })}
    </div>
  );
}
