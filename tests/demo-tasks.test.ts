import assert from "node:assert/strict";
import { test } from "node:test";
import { addDaysToKey, toDateKey } from "@/lib/date";
import { applyTaskUpdate, createSampleTasks, tasksFromForm } from "@/lib/tasks/demo";

test("a weekly task becomes one task per week sharing a series", () => {
  const today = toDateKey(new Date());
  const tasks = tasksFromForm({
    title: "Standup",
    notes: "",
    priority: "MEDIUM",
    tags: [],
    startTime: "",
    endTime: "",
    dueDate: today,
    recurrence: "WEEKLY",
  });
  assert.deepEqual(
    tasks.map((task) => task.dueDate),
    [0, 7, 14, 21, 28].map((days) => addDaysToKey(today, days))
  );
  assert.equal(new Set(tasks.map((task) => task.seriesId)).size, 1);
});

test("updating a task clears emptied fields and keeps the ones not passed", () => {
  const [task] = createSampleTasks();
  const updated = applyTaskUpdate(task, { dueDate: "" });
  assert.equal(updated.dueDate, null);
  assert.equal(updated.title, task.title);
  assert.equal(updated.priority, task.priority);
});
