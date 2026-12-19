"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { addDaysToKey, toDateKey } from "@/lib/date";
import { applyTaskUpdate, createSampleTasks, tasksFromForm } from "@/lib/tasks/demo";
import type { SmartTask } from "@/lib/tasks/grouping";
import { motion } from "framer-motion";
import { Appear } from "@/components/motion/appear";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CalendarManager } from "@/components/admin/tasks/calendar-manager";
import { TaskActionsProvider, type TaskActions } from "@/components/admin/tasks/task-actions";
import { TodoManager } from "@/components/admin/tasks/todo-manager";
import { Button } from "@/components/ui/button";

const VIEWS = [
  { id: "todos", label: "To-do list" },
  { id: "calendar", label: "Calendar" },
] as const;

const done = { success: true } as const;

// The real admin components on sample data held in memory. Rendered in the
// browser only, since the sample dates are relative to the visitor's today.
export default function AdminDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]["id"]>("todos");
  const [tasks, setTasks] = useState(createSampleTasks);

  const actions = useMemo<TaskActions>(() => {
    const patch = (id: string, change: (task: SmartTask) => SmartTask) =>
      setTasks((current) => current.map((task) => (task.id === id ? change(task) : task)));

    return {
      createTask: async (values) => {
        setTasks((current) => [...current, ...tasksFromForm(values)]);
        return done;
      },
      toggleTask: async (id, isDone) => {
        patch(id, (task) => ({ ...task, done: isDone, updatedAt: new Date().toISOString() }));
        return done;
      },
      updateTask: async (id, values) => {
        patch(id, (task) => applyTaskUpdate(task, values));
        return done;
      },
      deleteTask: async (id) => {
        setTasks((current) => current.filter((task) => task.id !== id));
        return done;
      },
      deleteTaskSeries: async (seriesId) => {
        const todayKey = toDateKey(new Date());
        const isPast = (task: SmartTask) => task.dueDate !== null && task.dueDate < todayKey;
        setTasks((current) => current.filter((task) => task.seriesId !== seriesId || isPast(task)));
        return done;
      },
    };
  }, []);

  const todayKey = toDateKey(new Date());
  const weekEndKey = addDaysToKey(todayKey, 7);
  const open = tasks.filter((task) => !task.done);
  const countDue = (isMatch: (dueDate: string) => boolean) =>
    open.filter((task) => task.dueDate !== null && isMatch(task.dueDate)).length;
  const stats = [
    { label: "Open tasks", value: open.length },
    { label: "Overdue", value: countDue((date) => date < todayKey) },
    { label: "Due today", value: countDue((date) => date === todayKey) },
    { label: "Next 7 days", value: countDue((date) => date > todayKey && date <= weekEndKey) },
  ];

  return (
    <TaskActionsProvider value={actions}>
      <div className="space-y-6">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="glass rounded-xl p-4">
              <dt className="text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="text-2xl font-semibold">{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-lg border border-border p-0.5">
            {VIEWS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={cn("relative rounded-md px-3 py-1.5", view === id && "font-medium")}
              >
                {view === id && (
                  <motion.span
                    layoutId="demo-view"
                    className="absolute inset-0 rounded-md bg-muted"
                    transition={SPRING}
                  />
                )}
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setTasks(createSampleTasks())}
          >
            <RotateCcw /> Reset
          </Button>
        </div>

        <Appear key={view}>
          {view === "todos" ? <TodoManager tasks={tasks} /> : <CalendarManager tasks={tasks} />}
        </Appear>
      </div>
    </TaskActionsProvider>
  );
}
