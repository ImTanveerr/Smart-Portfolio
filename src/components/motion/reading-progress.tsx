"use client";

import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";

// A thin bar along the top of long pages showing how far you've read.
// Shown on blog posts and project pages only.
export function ReadingProgress() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  if (!/^\/(blog|projects)\/./.test(pathname)) return null;

  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-[var(--accent-a)] to-[var(--accent-b)]"
      style={{ scaleX }}
    />
  );
}
