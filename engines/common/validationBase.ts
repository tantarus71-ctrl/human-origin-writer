export type BaseValidationResult = {
  meaningPreservationScore: number;
  unsupportedFactAdded: boolean;
  overclaimAdded: boolean;
  validationStatus: "PASS" | "REVIEW_REQUIRED" | "FAIL";
};
