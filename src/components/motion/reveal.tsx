"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { ENTER, IN_VIEW } from "@/lib/motion";

// Fades content in as it scrolls into view. `scale` suits images and panels.
export function Reveal({
  children,
  delay = 0,
  scale = 1,
  className,
}: {
  children: ReactNode;
  delay?: number;
  scale?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={IN_VIEW}
      transition={{ ...ENTER, delay }}
    >
      {children}
    </motion.div>
  );
}
