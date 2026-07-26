import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionBand({
  tinted,
  last,
  children,
  className,
}: {
  // Alternates which corner + accent color the glow sits behind this
  // section, so adjacent sections don't read as identical. Sections sit
  // directly on the page's ambient background (no boxed panel) - that
  // treatment is reserved for the navbar, see navbar.tsx.
  tinted?: boolean;
  last?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative py-10 sm:py-14", last && "pb-0")}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className={cn(
            "absolute size-[24rem] rounded-full blur-3xl",
            tinted
              ? "top-[-10%] right-[5%] bg-[radial-gradient(closest-side,var(--accent-b),transparent)] opacity-[0.06] dark:opacity-[0.08]"
              : "bottom-[-14%] left-[5%] bg-[radial-gradient(closest-side,var(--accent-a),transparent)] opacity-[0.05] dark:opacity-[0.07]"
          )}
        />
      </div>
      <div className={cn("relative mx-auto max-w-5xl", className)}>{children}</div>
    </div>
  );
}
