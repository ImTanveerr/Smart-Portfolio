import { prisma } from "@/lib/prisma";
import { fromDateKey, toDateKey } from "@/lib/date";
import {
  addRecurrenceInterval,
  occurrenceKeys,
  recurrenceHorizonKey,
} from "@/lib/tasks/occurrences";

// Recurring tasks are materialized as individual Task rows (see the Prisma
// schema comment) rather than computed on the fly, generated only up to
// the horizon in occurrences.ts. There's no background job to keep extending
// them over time, so instead this tops each series back up to the horizon
// whenever an admin page loads - cheap when a series is already caught up
// (the common case, since it's a no-op query per series), self-healing
// otherwise.
export async function ensureRecurringOccurrences(): Promise<void> {
  const horizonKey = recurrenceHorizonKey();

  const series = await prisma.task.groupBy({
    by: ["seriesId"],
    where: { seriesId: { not: null } },
    _max: { dueDate: true },
  });

  for (const entry of series) {
    if (!entry.seriesId || !entry._max.dueDate) continue;

    const maxKey = toDateKey(entry._max.dueDate);
    if (maxKey >= horizonKey) continue;

    const template = await prisma.task.findFirst({
      where: { seriesId: entry.seriesId },
      orderBy: { dueDate: "desc" },
    });
    if (!template || template.recurrence === "NONE") continue;

    const nextKey = addRecurrenceInterval(maxKey, template.recurrence);
    const rows = occurrenceKeys(nextKey, template.recurrence).map((dateKey) => ({
      title: template.title,
      notes: template.notes,
      priority: template.priority,
      tags: template.tags,
      startTime: template.startTime,
      endTime: template.endTime,
      recurrence: template.recurrence,
      seriesId: entry.seriesId,
      dueDate: fromDateKey(dateKey),
    }));

    if (rows.length > 0) {
      await prisma.task.createMany({ data: rows });
    }
  }
}
