"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

const CLICKABLE = "a, button, label, summary, [role=button], [role=option], [role=checkbox]";
const HAS_OWN_CURSOR = "input, textarea, iframe";
const FOLLOW = { stiffness: 500, damping: 40, mass: 0.6 };

type Mode = "hidden" | "idle" | "link" | "pressed";

const VARIANTS = {
  hidden: { opacity: 0, scale: 0.5 },
  idle: { opacity: 0.7, scale: 1 },
  link: { opacity: 1, scale: 1.5 },
  pressed: { opacity: 1, scale: 0.8 },
};

// A ring that trails the cursor and grows over anything clickable. The dot in
// the middle is a plain CSS cursor (see globals.css), so pointing stays exact
// and still works if this never loads.
export function CursorRing() {
  const shouldReduceMotion = useReducedMotion();
  const [mode, setMode] = useState<Mode>("hidden");
  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);
  const x = useSpring(pointerX, FOLLOW);
  const y = useSpring(pointerY, FOLLOW);

  useEffect(() => {
    if (shouldReduceMotion) return;
    let visible = false;

    function modeAt(target: EventTarget | null): Mode {
      if (!(target instanceof Element) || target.closest(HAS_OWN_CURSOR)) return "hidden";
      return target.closest(CLICKABLE) ? "link" : "idle";
    }
    function handleMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);
      if (!visible) {
        // Start at the cursor instead of flying in from the corner.
        x.jump(event.clientX);
        y.jump(event.clientY);
        visible = true;
      }
      if (event.buttons === 0) setMode(modeAt(event.target));
    }
    function handleDown(event: PointerEvent) {
      if (event.pointerType === "mouse") setMode("pressed");
    }
    function handleUp(event: PointerEvent) {
      if (event.pointerType === "mouse") setMode(modeAt(event.target));
    }
    function handleLeave() {
      visible = false;
      setMode("hidden");
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointerup", handleUp);
    document.documentElement.addEventListener("pointerleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, [pointerX, pointerY, shouldReduceMotion, x, y]);

  return (
    <motion.div
      aria-hidden
      data-cursor-ring={mode}
      className="pointer-events-none fixed top-0 left-0 z-[100] -mt-4 -ml-4 size-8 rounded-full border-2 border-[var(--accent-a)] bg-[var(--accent-a)]/10"
      style={{ x, y }}
      variants={VARIANTS}
      initial="hidden"
      animate={mode}
      transition={{ duration: 0.2 }}
    />
  );
}
