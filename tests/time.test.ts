import assert from "node:assert/strict";
import { test } from "node:test";
import { findTimeConflicts, formatTimeLabel } from "@/lib/tasks/time";

const slot = (id: string, startTime: string | null, endTime: string | null = null) => ({
  id,
  startTime,
  endTime,
});

test("formatTimeLabel handles noon and midnight", () => {
  assert.equal(formatTimeLabel("00:00"), "12AM");
  assert.equal(formatTimeLabel("12:05"), "12:05PM");
});

test("flags overlapping tasks but not back-to-back ones", () => {
  assert.deepEqual(
    findTimeConflicts([slot("a", "09:00", "10:00"), slot("b", "09:30", "11:00")]),
    new Set(["a", "b"])
  );
  assert.equal(
    findTimeConflicts([slot("a", "09:00", "10:00"), slot("b", "10:00", "11:00")]).size,
    0
  );
});

test("a task with no end time is assumed to last 30 minutes", () => {
  assert.equal(findTimeConflicts([slot("a", "09:00"), slot("b", "09:20")]).size, 2);
  assert.equal(findTimeConflicts([slot("a", "09:00"), slot("b", "09:30")]).size, 0);
});
