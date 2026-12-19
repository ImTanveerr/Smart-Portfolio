"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { EASE_OUT } from "@/lib/motion";

// The first page a visitor lands on shows immediately. Only moving between
// pages is animated, so this never delays the initial load.
let hasNavigated = false;

function Page({ children }: { children: ReactNode }) {
  const [isNavigation] = useState(() => hasNavigated);

  useEffect(() => {
    hasNavigated = true;
  }, []);

  return (
    <motion.div
      initial={isNavigation ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  return <Page key={usePathname()}>{children}</Page>;
}
