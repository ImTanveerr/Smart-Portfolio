import assert from "node:assert/strict";
import { test } from "node:test";
import { addDaysToKey, addMonthToKey, formatPublishDate } from "@/lib/date";

test("addDaysToKey crosses month and year boundaries", () => {
  assert.equal(addDaysToKey("2026-12-31", 1), "2027-01-01");
  assert.equal(addDaysToKey("2026-03-01", -1), "2026-02-28");
});

test("addMonthToKey clamps to the end of a shorter month instead of skipping it", () => {
  assert.equal(addMonthToKey("2026-01-31"), "2026-02-28");
  assert.equal(addMonthToKey("2028-01-31"), "2028-02-29");
  assert.equal(addMonthToKey("2026-05-31"), "2026-06-30");
});

test("addMonthToKey keeps ordinary days and rolls over the year", () => {
  assert.equal(addMonthToKey("2026-04-15"), "2026-05-15");
  assert.equal(addMonthToKey("2026-12-10"), "2027-01-10");
});

test("formatPublishDate does not depend on the machine's time zone", () => {
  assert.equal(formatPublishDate(new Date("2026-01-01T00:30:00Z")), "Jan 1, 2026");
});
