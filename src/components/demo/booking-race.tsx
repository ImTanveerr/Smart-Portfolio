"use client";

import { useState, useTransition } from "react";
import { Check, Lock, LockOpen, X } from "lucide-react";
import { runBookingRace, type BookingAttempt } from "@/lib/actions/booking-race";
import { motion } from "framer-motion";
import { Appear } from "@/components/motion/appear";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Run = { id: number; withLock: boolean; attempts: BookingAttempt[] };

// The bars replay both requests side by side, slowed down enough to follow.
const PLAYBACK_SECONDS = 1.4;

export function BookingRace() {
  const [run, setRun] = useState<Run | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function start(withLock: boolean) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await runBookingRace(withLock);
        if ("error" in result) setError(result.error);
        else setRun({ id: Date.now(), withLock, attempts: result.attempts });
      } catch {
        setError("The demo couldn't be reached. Please try again.");
      }
    });
  }

  return (
    <div className="glass space-y-5 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" disabled={isPending} onClick={() => start(false)}>
          <LockOpen /> Accept both, no lock
        </Button>
        <Button type="button" disabled={isPending} onClick={() => start(true)}>
          <Lock /> Accept both, with the lock
        </Button>
      </div>

      <div aria-live="polite" aria-busy={isPending} className={cn(isPending && "opacity-50")}>
        {error ? (
          <p className="text-destructive">{error}</p>
        ) : run ? (
          <Result key={run.id} run={run} />
        ) : (
          <p className="text-muted-foreground">
            Maya and Alex both want Saturday at 10:00. The guide accepts both at the same instant.
          </p>
        )}
      </div>
    </div>
  );
}

function Result({ run }: { run: Run }) {
  const accepted = run.attempts.filter((attempt) => attempt.accepted).length;
  const total = Math.max(...run.attempts.map((attempt) => attempt.finishedAt), 1);

  return (
    <Appear className="space-y-5">
      <p className="font-heading text-xl font-bold tracking-tight">
        {accepted > 1 ? "Double booked. Both were accepted." : "One accepted, one turned away."}
      </p>
      <ul className="space-y-4">
        {run.attempts.map((attempt) => {
          const checked = (attempt.checkedAt / total) * 100;
          const finished = (attempt.finishedAt / total) * 100;
          return (
            <li key={attempt.tourist} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <span className="flex items-center gap-2 font-medium">
                  {attempt.accepted ? (
                    <Check aria-hidden className="size-4 text-emerald-500" />
                  ) : (
                    <X aria-hidden className="size-4 text-destructive" />
                  )}
                  {attempt.tourist}: {attempt.accepted ? "accepted" : "slot already taken"}
                </span>
                <span className="font-mono text-sm text-muted-foreground">
                  checked at {attempt.checkedAt} ms, done at {attempt.finishedAt} ms
                </span>
              </div>
              {/* Grey is the wait before the check, colour is the booking work. */}
              <div aria-hidden className="relative h-2 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="absolute inset-y-0 left-0 origin-left bg-muted-foreground/40"
                  style={{ width: `${checked}%` }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: (checked / 100) * PLAYBACK_SECONDS, ease: "linear" }}
                />
                <motion.div
                  className="absolute inset-y-0 origin-left bg-[var(--accent-a)]"
                  style={{ left: `${checked}%`, width: `${finished - checked}%` }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    delay: (checked / 100) * PLAYBACK_SECONDS,
                    duration: ((finished - checked) / 100) * PLAYBACK_SECONDS,
                    ease: "linear",
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-muted-foreground">
        {run.withLock
          ? "The second request had to wait for the first to finish. By the time it checked, the booking was there."
          : "Both requests checked the slot before either had saved a booking, so both saw it as free."}
      </p>
    </Appear>
  );
}
