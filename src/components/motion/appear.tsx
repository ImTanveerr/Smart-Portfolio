"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { ENTER } from "@/lib/motion";

// For content that shows up in response to something: a sent message, a result,
// a new field. Plays as soon as it's added to the page.
export function Appear({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...ENTER, duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}
