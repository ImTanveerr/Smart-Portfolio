import { addDaysToKey, toDateKey } from "@/lib/date";
import { occurrenceKeys } from "@/lib/tasks/occurrences";
import type { SmartTask } from "@/lib/tasks/grouping";
import type { TaskFormValues } from "@/lib/validations";

// In-memory versions of what src/lib/actions/tasks.ts does in the database,
// for the public admin demo.

export function tasksFromForm(values: TaskFormValues): SmartTask[] {
  const isSeries = values.recurrence !== "NONE" && Boolean(values.dueDate);
  const seriesId = isSeries ? crypto.randomUUID() : null;
  const dueDates =
    isSeries && values.dueDate
      ? occurrenceKeys(values.dueDate, values.recurrence)
      : [values.dueDate || null];

  return dueDates.map((dueDate) => ({
    id: crypto.randomUUID(),
    title: values.title,
    notes: values.notes || null,
    done: false,
    priority: values.priority,
    dueDate,
    startTime: values.startTime || null,
    endTime: values.endTime || null,
    recurrence: isSeries ? values.recurrence : "NONE",
    seriesId,
    tags: values.tags,
    updatedAt: new Date().toISOString(),
  }));
}

export function applyTaskUpdate(task: SmartTask, values: Partial<TaskFormValues>): SmartTask {
  return {
    ...task,
    title: values.title?.trim() || task.title,
    notes: values.notes === undefined ? task.notes : values.notes || null,
    priority: values.priority ?? task.priority,
    tags: values.tags ?? task.tags,
    dueDate: values.dueDate === undefined ? task.dueDate : values.dueDate || null,
    startTime: values.startTime === undefined ? task.startTime : values.startTime || null,
    endTime: values.endTime === undefined ? task.endTime : values.endTime || null,
    updatedAt: new Date().toISOString(),
  };
}

export function createSampleTasks(): SmartTask[] {
  const today = toDateKey(new Date());
  const sample = (title: string, dueInDays: number | null, values: Partial<TaskFormValues> = {}) =>
    tasksFromForm({
      title,
      notes: "",
      priority: "MEDIUM",
      tags: [],
      startTime: "",
      endTime: "",
      recurrence: "NONE",
      dueDate: dueInDays === null ? "" : addDaysToKey(today, dueInDays),
      ...values,
    });

  return [
    sample("Fix the broken link in the footer", -1, { priority: "HIGH", tags: ["bug"] }),
    sample("Review pull request", 0, {
      priority: "HIGH",
      startTime: "10:00",
      endTime: "10:45",
      tags: ["work"],
    }),
    // Overlaps the review above, so the calendar shows its conflict warning.
    sample("Call with a client", 0, { startTime: "10:30", endTime: "11:00", tags: ["work"] }),
    sample("Team sync", 1, {
      startTime: "09:00",
      endTime: "09:30",
      recurrence: "WEEKLY",
      tags: ["work"],
    }),
    sample("Write the release notes", 2, { notes: "Cover the new booking flow." }),
    sample("Back up the database", 5, { priority: "LOW", recurrence: "MONTHLY" }),
    sample("Read about database isolation levels", null, { priority: "LOW", tags: ["learning"] }),
    sample("Pick a colour for the new badge", null),
  ].flat();
}
