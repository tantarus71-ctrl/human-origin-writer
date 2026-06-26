import { validateRewrite } from "@/engines/rewrite/validationEngine";

export function validateOfficeRewrite(originalText: string, rewrittenText: string) {
  return validateRewrite(originalText, rewrittenText);
}
