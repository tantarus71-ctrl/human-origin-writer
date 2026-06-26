import OpenAI from "openai";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function readOpenAiKeyFromEnvFile() {
  try {
    const envText = readFileSync(join(process.cwd(), ".env"), "utf8");
    const match = envText.match(/^OPENAI_API_KEY=(.*)$/m);
    return match?.[1]?.trim().replace(/^"|"$/g, "");
  } catch {
    return undefined;
  }
}

export const openaiApiKey = (() => {
  const envFileKey = readOpenAiKeyFromEnvFile();
  if (envFileKey && envFileKey.length > 20) return envFileKey;
  return process.env.OPENAI_API_KEY?.trim();
})();

const hasUsableOpenAiKey = Boolean(openaiApiKey && openaiApiKey.length > 20);

export const openai = hasUsableOpenAiKey
  ? new OpenAI({ apiKey: openaiApiKey })
  : null;
