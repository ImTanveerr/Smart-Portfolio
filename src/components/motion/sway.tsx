"use client";

import { motion, useReducedMotion, useSpring } from "framer-motion";
import { useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const TILT = { stiffness: 180, damping: 18 };
const SETTLE = { type: "spring", stiffness: 160, damping: 14 } as const;

// Makes a box float up, lean towards the cursor and swim gently from side to
// side while the cursor is on it. `swing` is how far it rocks, in degrees:
// small boxes can take more than large ones. The outer box never moves, so the
// cursor can't slip off the edge and make it flicker.
export function Sway({
  children,
  className,
  swing = 1.5,
  tilt = 8,
  lift = 8,
}: {
  children: ReactNode;
  className?: string;
  swing?: number;
  tilt?: number;
  lift?: number;
}) {
  const [hovered, setHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const rotateX = useSpring(0, TILT);
  const rotateY = useSpring(0, TILT);

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (shouldReduceMotion || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - 0.5) * tilt);
    rotateX.set((0.5 - (event.clientY - box.top) / box.height) * tilt);
  }

  return (
    <motion.div
      className={className}
      onPointerMove={handleMove}
      onHoverStart={() => setHovered(!shouldReduceMotion)}
      onHoverEnd={() => {
        setHovered(false);
        rotateX.set(0);
        rotateY.set(0);
      }}
    >
      <motion.div
        className={cn("size-full", hovered && "will-change-transform")}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        animate={
          hovered
            ? { y: -lift, x: [0, 3, 0, -3, 0], rotate: [0, swing, 0, -swing, 0] }
            : { y: 0, x: 0, rotate: 0 }
        }
        transition={
          hovered
            ? {
                y: SETTLE,
                x: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
              }
            : SETTLE
        }
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
