"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { ActionResult } from "@/lib/actions/types";
import type { MoveDirection } from "@/lib/reorder";
import { Button } from "@/components/ui/button";

export function MoveButtons({
  label,
  isFirst,
  isLast,
  onMove,
}: {
  label: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: MoveDirection) => Promise<ActionResult>;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function move(direction: MoveDirection) {
    startTransition(async () => {
      await onMove(direction);
      router.refresh();
    });
  }

  return (
    <div className="flex">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Move ${label} up`}
        disabled={isFirst || isPending}
        onClick={() => move("up")}
      >
        <ArrowUp />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Move ${label} down`}
        disabled={isLast || isPending}
        onClick={() => move("down")}
      >
        <ArrowDown />
      </Button>
    </div>
  );
}
