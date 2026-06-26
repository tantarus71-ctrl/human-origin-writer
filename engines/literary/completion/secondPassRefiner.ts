import type { CompletionCheckInput } from "./genreCompletionTypes";
import { runCompletionGate } from "./completionGate";

function normalizeEnding(text: string) {
  return text.trim().replace(/\n{3,}/g, "\n\n");
}

function buildGenreSupplement(genreKey: string) {
  if (genreKey === "poetry") {
    return "창가에 남은 빛, 손끝의 온도, 대답 없이 멈춘 사물 하나를 더 배치해 정서를 직접 말하지 않고 남겨 둡니다.";
  }
  if (genreKey === "fiction" || genreKey === "novel" || genreKey === "short_story") {
    return "인물이 무엇을 바라보고, 무엇을 망설이며, 어떤 작은 행동을 선택하는지 한 장면으로 더 보여줍니다.";
  }
  if (genreKey === "memoir") {
    return "그때의 장소와 몸의 감각을 한 번 더 불러오고, 지금의 시선이 어떻게 달라졌는지 조심스럽게 덧붙입니다.";
  }
  if (genreKey === "essay") {
    return "개인적 장면에서 출발해 생각이 조금 이동하는 지점을 덧붙이고, 단정 대신 여지를 남깁니다.";
  }
  return "작은 관찰, 감각, 문장 호흡의 변화를 더해 설명보다 장면이 먼저 남도록 다듬습니다.";
}

export function refineToCompletion(input: CompletionCheckInput) {
  const gate = runCompletionGate(input);
  if (gate.score.isComplete) {
    return {
      refinedText: normalizeEnding(input.text),
      changed: false,
      completion: gate,
      refinementNotes: ["완성도 게이트를 통과해 추가 보정하지 않았습니다."],
    };
  }

  const supplement = buildGenreSupplement(gate.plan.genreKey);
  const refinedText = normalizeEnding([input.text.trim(), supplement].filter(Boolean).join("\n\n"));
  const refinedGate = runCompletionGate({ ...input, text: refinedText });

  return {
    refinedText,
    changed: true,
    completion: refinedGate,
    refinementNotes: [
      "완성도 기준 미달 항목을 기준으로 장르 보정문을 추가했습니다.",
      ...gate.score.missingRequirements.slice(0, 4),
    ],
  };
}
