import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { createBackup } from "@/lib/content/backup";
import { prisma } from "@/lib/prisma";
import { toDateKey } from "@/lib/date";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return new Response("Unauthorized", { status: 401 });

  return new Response(JSON.stringify(await createBackup(prisma), null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="portfolio-backup-${toDateKey(new Date())}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
