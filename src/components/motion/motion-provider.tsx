"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

// "user" drops all movement for visitors whose system asks for reduced motion.
// They still get the fades, so no component has to handle that itself.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
