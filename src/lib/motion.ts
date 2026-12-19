// Shared timing, so every animation on the site feels related.
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const ENTER = { duration: 0.6, ease: EASE_OUT } as const;
export const QUICK = { duration: 0.25, ease: EASE_OUT } as const;
export const SPRING = { type: "spring", stiffness: 380, damping: 32 } as const;

// Start animating a little after an element scrolls into view.
export const IN_VIEW = { once: true, margin: "0px 0px -60px 0px" } as const;
