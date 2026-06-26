import type { LengthPlan } from "./genreCompletionTypes";

export function countKoreanChars(text: string) {
  return Array.from(text ?? "").length;
}

export function buildLengthPlan(input: {
  targetLength?: number;
  lengthMode?: "around" | "minimum" | "maximum";
  fallbackMin?: number;
}): LengthPlan {
  const targetLength = input.targetLength && input.targetLength > 0 ? input.targetLength : undefined;
  const mode = targetLength ? (input.lengthMode ?? "around") : "none";

  if (!targetLength) {
    return {
      mode: "none",
      minLength: input.fallbackMin,
      instruction: input.fallbackMin
        ? `공백 포함 최소 ${input.fallbackMin}자 이상으로 장르의 구조가 보일 만큼 작성한다.`
        : "고정 글자수 없이 장르 완성도를 우선한다.",
    };
  }

  if (mode === "minimum") {
    return {
      targetLength,
      mode,
      minLength: targetLength,
      instruction: `공백 포함 최소 ${targetLength}자 이상으로 작성한다.`,
    };
  }

  if (mode === "maximum") {
    return {
      targetLength,
      mode,
      maxLength: targetLength,
      instruction: `공백 포함 최대 ${targetLength}자를 넘지 않는다.`,
    };
  }

  const minLength = Math.max(1, Math.round(targetLength * 0.9));
  const maxLength = Math.round(targetLength * 1.1);
  return {
    targetLength,
    mode,
    minLength,
    maxLength,
    instruction: `공백 포함 ${minLength}~${maxLength}자 범위로 작성한다. 이 범위는 강제 조건이다.`,
  };
}

export function scoreLengthFit(text: string, plan: LengthPlan) {
  const length = countKoreanChars(text);
  if (plan.mode === "none") {
    if (!plan.minLength) return 90;
    return length >= plan.minLength ? 92 : Math.max(40, Math.round((length / plan.minLength) * 92));
  }
  if (plan.minLength && length < plan.minLength) return Math.max(35, Math.round((length / plan.minLength) * 100));
  if (plan.maxLength && length > plan.maxLength) return Math.max(35, Math.round((plan.maxLength / length) * 100));
  return 100;
}
