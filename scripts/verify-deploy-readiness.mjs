import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

const requiredFiles = [
  "package.json",
  "next.config.ts",
  "prisma/schema.prisma",
  "prisma/migrations",
  ".env.example",
  "vercel.json",
  "app/api/orchestrator/rewrite-validate/route.ts",
  "app/api/orchestrator/humanize-again/route.ts",
  "app/api/business-plan/hub/route.ts",
  "app/api/export/business-plan-pptx/route.ts",
];

const requiredEnvNames = [
  "DATABASE_URL",
  "OPENAI_API_KEY",
  "GEMINI_API_KEY",
];

function checkFiles() {
  const missing = requiredFiles.filter((file) => !existsSync(file));
  return {
    ok: missing.length === 0,
    missing,
  };
}

function checkEnv() {
  const missing = requiredEnvNames.filter((name) => !process.env[name] || process.env[name]?.trim().length === 0);
  const optional = {
    OPENAI_MODEL: process.env.OPENAI_MODEL || "gpt-4o-mini(default)",
    GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-2.5-flash(default)",
  };
  return {
    ok: missing.length === 0,
    missing,
    optional,
  };
}

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: "pipe",
    shell: process.platform === "win32",
    encoding: "utf8",
  });

  return {
    ok: result.status === 0,
    status: result.status,
    stdout: result.stdout?.trim(),
    stderr: result.stderr?.trim(),
  };
}

const files = checkFiles();
const env = checkEnv();
const prisma = run("npx", ["prisma", "validate"]);

const report = {
  ready: files.ok && prisma.ok,
  files,
  env: {
    ok: env.ok,
    missing: env.missing,
    optional: env.optional,
    note: env.ok
      ? "Required deployment environment variables are present in this shell."
      : "Missing env vars are expected before local shell export, but they must be set in Vercel.",
  },
  prisma: {
    ok: prisma.ok,
    status: prisma.status,
    stderr: prisma.stderr,
  },
  deploymentChecklist: [
    "Create Neon PostgreSQL database.",
    "Set DATABASE_URL, OPENAI_API_KEY, GEMINI_API_KEY in Vercel.",
    "Run npx prisma migrate deploy against Neon DATABASE_URL.",
    "Run dataset seed/import if needed.",
    "Deploy Vercel project with root directory human-origin-writer.",
    "Verify /api/datasets/stats, /api/business-plan/hub, /api/orchestrator/rewrite-validate, /api/export/business-plan-pptx.",
  ],
};

console.log(JSON.stringify(report, null, 2));

if (!files.ok || !prisma.ok) {
  process.exit(1);
}
