"use client";

import { motion } from "framer-motion";
import { EASE_OUT, IN_VIEW } from "@/lib/motion";
import { cn } from "@/lib/utils";

// A decorative line that draws itself in, from the left or from the top. The
// wrapper is what's watched for scrolling, because a line scaled to nothing
// has no size to detect.
export function DrawnLine({
  direction = "right",
  className,
  color,
}: {
  direction?: "right" | "down";
  className?: string;
  color: string;
}) {
  const axis = direction === "right" ? "scaleX" : "scaleY";
  return (
    <motion.span
      aria-hidden
      className={cn("block", className)}
      initial="hidden"
      whileInView="visible"
      viewport={IN_VIEW}
    >
      <motion.span
        className={cn("block size-full rounded-full", color)}
        style={{ originX: 0, originY: 0 }}
        variants={{ hidden: { [axis]: 0 }, visible: { [axis]: 1 } }}
        transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.15 }}
      />
    </motion.span>
  );
}
