import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1000;

// Vercel sets x-forwarded-for itself, so a visitor can't fake it there. The
// address is hashed because it's personal data and only equality matters.
export function hashClientIp(forwardedFor: string | null | undefined): string {
  const ip = forwardedFor?.split(",")[0]?.trim() || "unknown";
  return createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "")
    .update(ip)
    .digest("hex")
    .slice(0, 32);
}

// Records a hit and says whether it's within the limit. The row is written
// before counting, so a burst of parallel requests can't all slip past the
// check. A refused hit is removed again, otherwise retrying while blocked
// would keep extending the block. Windows can be up to a day long.
export async function takeRateLimit(key: string, max: number, windowMs: number): Promise<boolean> {
  // Clears out expired rows now and then, so no scheduled job is needed.
  if (Math.random() < 0.02) {
    await prisma.rateLimitHit.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - DAY_MS) } },
    });
  }

  const hit = await prisma.rateLimitHit.create({ data: { key } });
  const count = await prisma.rateLimitHit.count({
    where: { key, createdAt: { gte: new Date(Date.now() - windowMs) } },
  });
  if (count <= max) return true;

  await prisma.rateLimitHit.deleteMany({ where: { id: hit.id } });
  return false;
}

export async function clearRateLimit(key: string): Promise<void> {
  await prisma.rateLimitHit.deleteMany({ where: { key } });
}
