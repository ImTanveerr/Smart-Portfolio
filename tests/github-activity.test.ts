import assert from "node:assert/strict";
import { test } from "node:test";
import {
  githubUsername,
  latestWeeks,
  parseContributions,
  type ActivityDay,
} from "@/lib/services/github-activity";

test("reads the username from a profile link only", () => {
  assert.equal(githubUsername("https://github.com/some-user/"), "some-user");
  assert.equal(githubUsername("https://github.com/some-user/repo"), null);
  assert.equal(githubUsername("https://example.com/some-user"), null);
});

test("reads counts and sorts days by date", () => {
  const html = `
    <td data-date="2026-12-07" id="day-1" data-level="4" class="x"></td>
    <td data-date="2026-12-06" id="day-0" data-level="0" class="x"></td>
    <tool-tip id="t0" for="day-0" class="y">No contributions on December 6th.</tool-tip>
    <tool-tip id="t1" for="day-1" class="y">1,204 contributions on December 7th.</tool-tip>`;
  assert.deepEqual(parseContributions(html), [
    { date: "2026-12-06", count: 0, level: 0 },
    { date: "2026-12-07", count: 1204, level: 4 },
  ]);
  assert.deepEqual(parseContributions("<p>Something else</p>"), []);
});

test("keeps whole weeks starting on Sunday", () => {
  const start = Date.UTC(2026, 10, 1); // a Sunday
  const days: ActivityDay[] = Array.from({ length: 24 }, (_, i) => ({
    date: new Date(start + i * 86_400_000).toISOString().slice(0, 10),
    count: 1,
    level: 1,
  }));
  const recent = latestWeeks(days, 2);
  assert.equal(recent[0].date, "2026-11-15");
  assert.equal(recent.length, 10);
});
