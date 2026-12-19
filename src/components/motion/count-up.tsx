"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { EASE_OUT } from "@/lib/motion";

// The real number is in the page from the start, for search engines and
// visitors without JavaScript. It counts up once when it scrolls into view.
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || !inView || shouldReduceMotion) return;

    const controls = animate(0, value, {
      duration: 1.2,
      ease: EASE_OUT,
      onUpdate: (latest) => {
        element.textContent = String(Math.round(latest));
      },
    });
    return () => {
      controls.stop();
      element.textContent = String(value);
    };
  }, [inView, value, shouldReduceMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}
