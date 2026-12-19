"use client";

import { createContext, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  createTask,
  deleteTask,
  deleteTaskSeries,
  toggleTask,
  updateTask,
} from "@/lib/actions/tasks";
import type { ActionResult } from "@/lib/actions/types";
import type { TaskFormValues } from "@/lib/validations";

export type TaskUpdatePayload = Parameters<typeof updateTask>[1];

export type TaskActions = {
  createTask: (values: TaskFormValues) => Promise<ActionResult>;
  toggleTask: (id: string, done: boolean) => Promise<ActionResult>;
  updateTask: (id: string, values: TaskUpdatePayload) => Promise<ActionResult>;
  deleteTask: (id: string) => Promise<ActionResult>;
  deleteTaskSeries: (seriesId: string) => Promise<ActionResult>;
};

// The public demo provides actions that work on in-memory sample data, so it
// runs the very same to-do list and calendar as the admin panel. With no
// provider, the real Server Actions are used.
const TaskActionsContext = createContext<TaskActions | null>(null);

export const TaskActionsProvider = TaskActionsContext.Provider;

export function useTaskActions(): TaskActions {
  const override = useContext(TaskActionsContext);
  const router = useRouter();

  return useMemo(() => {
    if (override) return override;

    const refreshAfter =
      <Args extends unknown[]>(action: (...args: Args) => Promise<ActionResult>) =>
      async (...args: Args) => {
        const result = await action(...args);
        if (!("error" in result)) router.refresh();
        return result;
      };

    return {
      createTask: refreshAfter(createTask),
      toggleTask: refreshAfter(toggleTask),
      updateTask: refreshAfter(updateTask),
      deleteTask: refreshAfter(deleteTask),
      deleteTaskSeries: refreshAfter(deleteTaskSeries),
    };
  }, [override, router]);
}
