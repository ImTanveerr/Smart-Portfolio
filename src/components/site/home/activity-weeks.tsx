"use client";

import { motion, type Variants } from "framer-motion";
import type { ComponentProps } from "react";
import { EASE_OUT, IN_VIEW } from "@/lib/motion";

const weeks: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.025 } } };
const week: Variants = {
  hidden: { opacity: 0, scale: 0.6 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: EASE_OUT } },
};

// Fills the GitHub calendar in from the oldest week to the newest.
export function ActivityWeeks(props: ComponentProps<typeof motion.div>) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={IN_VIEW}
      variants={weeks}
      {...props}
    />
  );
}

export function ActivityWeek(props: ComponentProps<typeof motion.div>) {
  return <motion.div variants={week} {...props} />;
}
