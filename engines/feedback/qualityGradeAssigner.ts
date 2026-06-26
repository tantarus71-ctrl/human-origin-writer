export function assignQualityGrade(input: {
  userApproved?: boolean;
  userEdited?: boolean;
  downloaded?: boolean;
  requestedRewrite?: boolean;
}) {
  if (input.userApproved && input.downloaded) return "A";
  if (input.userApproved && input.userEdited) return "B";
  if (input.requestedRewrite) return "FAILURE_CANDIDATE";
  return "PENDING";
}
