import type { ModelJudgeResult } from "@/engines/adapters/modelAdapter.types";

export function describeConflict(results: ModelJudgeResult[]) {
  const scores = results.map((result) => result.score);
  const diff = Math.max(...scores) - Math.min(...scores);
  if (diff >= 25) return "모델 간 점수 차이가 커서 사람 검토가 필요합니다.";
  if (diff >= 12) return "모델 간 판단 차이가 있어 추가 질문 또는 보수적 재작성이 좋습니다.";
  return "모델 판단이 대체로 일치합니다.";
}
