import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { jsonResponse } from "@/lib/jsonResponse";

const execFileAsync = promisify(execFile);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const args = ["scripts/import-mvp-dataset.mjs"];

  if (body.zipPath) args.push("--zip", String(body.zipPath));
  if (body.version) args.push("--version", String(body.version));
  if (body.dryRun) args.push("--dry-run");
  if (body.limit) args.push("--limit", String(body.limit));
  if (body.attemptRepair) args.push("--attempt-repair");

  try {
    const { stdout, stderr } = await execFileAsync("node", args, {
      cwd: process.cwd(),
      timeout: 120000,
      maxBuffer: 1024 * 1024 * 20,
    });

    return jsonResponse({
      result: stdout ? JSON.parse(stdout) : null,
      stderr: stderr || undefined,
    });
  } catch (error) {
    return jsonResponse({
      error: "MVP 데이터셋 import 실행에 실패했습니다.",
      detail: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
