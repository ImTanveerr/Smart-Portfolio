import { PrismaPg } from "@prisma/adapter-pg";
import { $Enums, Prisma, PrismaClient } from "@/generated/prisma/client";

// Prisma 7 talks to Postgres through a driver adapter rather than its own
// bundled engine, so the pool needs to be created explicitly here.
function createClient() {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
}

// Every model, field and enum value in the generated client. Changes whenever
// `prisma generate` runs after a schema edit.
const schemaKey = JSON.stringify([
  Object.entries(Prisma).filter(([name]) => name.endsWith("ScalarFieldEnum")),
  $Enums,
]);

// Next.js dev mode hot-reloads modules on every file save, which would create
// a new PrismaClient (and a new connection pool) each time without this.
// Stashing the instance on `globalThis` lets it survive reloads. It's replaced
// when the schema changes; a stale client has no property for a new model, so
// every page using it would crash until the dev server was restarted.
const globalForPrisma = globalThis as unknown as {
  prismaCache: { client: PrismaClient; schemaKey: string } | undefined;
};

const cached = globalForPrisma.prismaCache;

export const prisma = cached?.schemaKey === schemaKey ? cached.client : createClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaCache = { client: prisma, schemaKey };
}
