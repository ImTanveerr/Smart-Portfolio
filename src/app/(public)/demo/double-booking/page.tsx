import { Reveal } from "@/components/motion/reveal";
import type { Metadata } from "next";
import Link from "next/link";
import { BookingRace } from "@/components/demo/booking-race";
import { MarkdownContent } from "@/components/site/shared/markdown-content";
import { BOOKING_DEMO } from "@/lib/site/demos";

export const metadata: Metadata = {
  title: BOOKING_DEMO.title,
  alternates: { canonical: BOOKING_DEMO.href },
  description: BOOKING_DEMO.description,
};

export const revalidate = 3600;

const explanation = `## How the lock works

\`\`\`ts
await prisma.$transaction(async (tx) => {
  // One accept per guide at a time. Released when the transaction ends.
  await tx.$executeRaw\`SELECT pg_advisory_xact_lock(hashtext(\${guideKey}))\`;

  await assertGuideIsFree(tx, guideId, start, durationHours);
  await acceptBooking(tx, bookingId);
});
\`\`\`

Checking a slot and saving the booking are two steps. Without a lock, a second request can run its check in the gap between them. The lock makes requests for the same guide take turns, while other guides carry on as normal.

## Is this real?

Yes. Each click runs two simultaneous transactions in this site's PostgreSQL database and shows what came back. Two things are arranged so the race happens every time: both requests start together, and each pauses for 300 ms between checking and saving. The names and the slot are made up, and the rows are deleted afterwards.

TourGuide uses the same lock when a guide accepts a booking. It locks per guide, and also checks for tours that overlap rather than only exact matches.`;

export default function DoubleBookingPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Reveal className="space-y-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{BOOKING_DEMO.title}</h1>
        <p className="text-lg text-muted-foreground">
          Two bookings for one slot, accepted at the same moment. It&apos;s the problem behind the
          booking flow in{" "}
          <Link href="/projects/tourguide" className="text-foreground underline underline-offset-4">
            TourGuide
          </Link>
          . Try it without the fix, then with it.
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <BookingRace />
      </Reveal>
      <Reveal>
        <MarkdownContent content={explanation} />
      </Reveal>
    </div>
  );
}
