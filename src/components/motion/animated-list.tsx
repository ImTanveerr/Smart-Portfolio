"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { EASE_OUT, IN_VIEW, QUICK, SPRING } from "@/lib/motion";

type Props<T> = { items: T[]; children: (item: T, index: number) => ReactNode };

// A grid whose items slide to their new place when the list is filtered.
export function AnimatedGrid<T extends { id: string }>({
  items,
  className,
  children,
}: Props<T> & { className?: string }) {
  return (
    <ul className={className}>
      <AnimatePresence mode="popLayout">
        {items.map((item, i) => (
          <motion.li
            key={item.id}
            layout="position"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.45, ease: EASE_OUT, delay: Math.min(i * 0.04, 0.32) },
            }}
            viewport={IN_VIEW}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            transition={SPRING}
          >
            {children(item, i)}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

// For lists that change while you work on them. What's there at the start
// doesn't animate; adding, removing and reordering does.
export function AnimatedList<T extends { id: string }>({ items, children }: Props<T>) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {items.map((item, i) => (
        <motion.div
          key={item.id}
          layout="position"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, x: 16, transition: { duration: 0.15 } }}
          transition={{ ...QUICK, layout: SPRING }}
        >
          {children(item, i)}
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
