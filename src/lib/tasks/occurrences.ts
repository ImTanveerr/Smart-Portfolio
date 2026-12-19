import { addDays, addDaysToKey, addMonthToKey, toDateKey } from "@/lib/date";
import type { TaskFormValues } from "@/lib/validations";

// Free of database imports so the public demo can use it in the browser.

// How far ahead recurring tasks get materialized as real rows, and a safety
// cap on how many get generated in one pass (relevant for DAILY series,
// which would otherwise generate one row per day).
const RECURRENCE_HORIZON_DAYS = 30;
const MAX_GENERATED_OCCURRENCES = 60;

type Recurrence = TaskFormValues["recurrence"];

export function addRecurrenceInterval(dateKey: string, recurrence: Recurrence): string {
  if (recurrence === "DAILY") return addDaysToKey(dateKey, 1);
  if (recurrence === "WEEKLY") return addDaysToKey(dateKey, 7);
  if (recurrence === "MONTHLY") return addMonthToKey(dateKey);
  return dateKey;
}

export function recurrenceHorizonKey(): string {
  return toDateKey(addDays(new Date(), RECURRENCE_HORIZON_DAYS));
}

// Every due date of a series from `startKey` up to the horizon.
export function occurrenceKeys(startKey: string, recurrence: Recurrence): string[] {
  if (recurrence === "NONE") return [startKey];

  const horizonKey = recurrenceHorizonKey();
  const keys: string[] = [];
  let cursor = startKey;
  while (cursor <= horizonKey && keys.length < MAX_GENERATED_OCCURRENCES) {
    keys.push(cursor);
    cursor = addRecurrenceInterval(cursor, recurrence);
  }
  return keys;
}
