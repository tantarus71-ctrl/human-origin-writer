import type { ConflictLevel, ConsensusAction } from "@/engines/adapters/modelAdapter.types";

export function decideFinalAction(input: {
  finalScore: number;
  conflictLevel: ConflictLevel;
  meaningPreservationScore: number;
  userInputReflectionScore: number;
  unsupportedFactAdded: boolean;
  overclaimAdded: boolean;
  geminiFailed: boolean;
}): ConsensusAction {
  if (input.unsupportedFactAdded || input.overclaimAdded || input.geminiFailed) return "REWRITE";
  if (input.meaningPreservationScore < 85) return "REWRITE";
  if (input.userInputReflectionScore < 70) return "ASK_USER";
  if (input.conflictLevel === "HIGH") return "HUMAN_REVIEW";
  if (input.finalScore >= 86) return "ASK_USER";
  if (input.finalScore < 50) return "PASS";
  return input.finalScore >= 71 ? "ASK_USER" : "PASS";
}
