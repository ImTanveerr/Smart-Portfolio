import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { restoreBackup } from "../src/lib/content/backup";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("Usage: pnpm db:restore <backup-file.json>");

  await restoreBackup(prisma, JSON.parse(await readFile(file, "utf8")));
  console.log("Backup restored.");
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
