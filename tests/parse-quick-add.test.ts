import assert from "node:assert/strict";
import { test } from "node:test";
import { addDaysToKey, toDateKey } from "@/lib/date";
import { parseQuickAdd } from "@/lib/tasks/parse-quick-add";

const today = () => toDateKey(new Date());

test("pulls date, time, tag and priority out of one line", () => {
  const result = parseQuickAdd("Send proposal tomorrow 3pm #Work urgent");
  assert.equal(result.title, "Send proposal");
  assert.equal(result.dueDate, addDaysToKey(today(), 1));
  assert.equal(result.startTime, "15:00");
  assert.equal(result.priority, "HIGH");
  assert.deepEqual(result.tags, ["work"]);
});

test("reads a time range", () => {
  const result = parseQuickAdd("Standup tomorrow 9am to 10:30am");
  assert.equal(result.startTime, "09:00");
  assert.equal(result.endTime, "10:30");
});

test("a repeating task with no date starts today", () => {
  const result = parseQuickAdd("Review pull requests every day");
  assert.equal(result.title, "Review pull requests");
  assert.equal(result.recurrence, "DAILY");
  assert.equal(result.dueDate, today());
});

test("drops the preposition left in front of a removed date", () => {
  assert.equal(parseQuickAdd("Finish report by friday").title, "Finish report");
});

test("leaves plain text untouched", () => {
  const result = parseQuickAdd("Buy milk");
  assert.equal(result.title, "Buy milk");
  assert.equal(result.dueDate, "");
  assert.equal(result.recurrence, "NONE");
});
