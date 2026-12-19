import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

// framer-motion's useReducedMotion already returns the visitor's preference on
// the first client render, while the server can only assume "no preference".
// Components that add or remove elements based on it then fail to hydrate.
// This reports false during hydration and the real value straight after.
export function useHydratedReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  );
}
