"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashClientIp, takeRateLimit } from "@/lib/auth/rate-limit";

const MAX_RUNS_PER_MINUTE = 20;
// Stands in for the real work between checking a slot and saving the booking.
const WORK_MS = 300;

export type BookingAttempt = {
  tourist: string;
  accepted: boolean;
  // Milliseconds since both requests reached the database.
  checkedAt: number;
  finishedAt: number;
};

// Resolves for everyone once `count` callers have arrived. Opening a database
// connection takes a varying amount of time; without this, one request could
// finish before the other even starts and there'd be no race to show.
function createStartingLine(count: number) {
  let release = () => {};
  const everyoneReady = new Promise<void>((resolve) => {
    release = resolve;
  });
  return () => {
    count -= 1;
    if (count === 0) release();
    return everyoneReady;
  };
}

// A public demo of the check TourGuide makes when a guide accepts a booking,
// as two genuinely simultaneous transactions in this site's own database.
export async function runBookingRace(
  withLock: boolean
): Promise<{ error: string } | { attempts: BookingAttempt[] }> {
  const slotId = randomUUID();
  const atStartingLine = createStartingLine(2);
  let startedAt = 0;

  const accept = (tourist: string) =>
    prisma.$transaction(
      async (tx): Promise<BookingAttempt> => {
        await atStartingLine();
        startedAt ||= performance.now();
        const elapsed = () => Math.round(performance.now() - startedAt);

        if (withLock === true) {
          // Held until this transaction ends, so the other request waits here.
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${slotId}))`;
        }

        const existing = await tx.demoBooking.count({ where: { slotId } });
        const checkedAt = elapsed();
        if (existing > 0) return { tourist, accepted: false, checkedAt, finishedAt: checkedAt };

        await new Promise((resolve) => setTimeout(resolve, WORK_MS));
        await tx.demoBooking.create({ data: { slotId, tourist } });
        return { tourist, accepted: true, checkedAt, finishedAt: elapsed() };
      },
      { maxWait: 5_000, timeout: 10_000 }
    );

  try {
    const visitor = hashClientIp((await headers()).get("x-forwarded-for"));
    if (!(await takeRateLimit(`race:${visitor}`, MAX_RUNS_PER_MINUTE, 60_000))) {
      return { error: "That's a lot of bookings! Please wait a minute and try again." };
    }

    const attempts = await Promise.all([accept("Maya"), accept("Alex")]);
    await prisma.demoBooking.deleteMany({ where: { slotId } });
    return { attempts };
  } catch (error) {
    console.error("Booking race failed", error);
    return { error: "The demo database didn't respond. Please try again." };
  }
}
