import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const databaseUrl = process.env.DATABASE_URL || "";

if (!databaseUrl.startsWith("postgresql://")) {
  console.error("[neon-check] DATABASE_URL is missing or invalid.");
  process.exit(1);
}

const isNeon = databaseUrl.includes("neon.tech");
const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
  const [
    datasetRecords,
    approvedRecords,
    labels,
    failures,
    importErrors,
    documents,
    rewriteLogs,
    groups,
  ] = await Promise.all([
    prisma.datasetRecord.count(),
    prisma.datasetRecord.count({ where: { approvedForTraining: true } }),
    prisma.datasetLabel.count(),
    prisma.datasetFailureCase.count(),
    prisma.datasetImportError.count(),
    prisma.document.count(),
    prisma.rewriteLog.count(),
    prisma.datasetRecord.groupBy({
      by: ["documentGroup"],
      _count: true,
      orderBy: { documentGroup: "asc" },
    }),
  ]);

  console.log(JSON.stringify({
    database: isNeon ? "Neon" : "Non-Neon PostgreSQL",
    connected: true,
    datasetRecords,
    approvedRecords,
    labels,
    failures,
    importErrors,
    documents,
    rewriteLogs,
    groups: groups.map((group) => ({
      documentGroup: group.documentGroup,
      count: group._count,
    })),
  }, null, 2));
}

main()
  .catch((error) => {
    console.error("[neon-check] failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
