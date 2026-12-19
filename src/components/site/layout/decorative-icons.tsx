import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type IconSpec = {
  Icon: LucideIcon;
  className: string;
};

// Faint icon glyphs scattered behind a section's content - purely
// decorative texture, not tech-stack callouts, so any icon set reads fine
// anywhere. Meant to sit inside a section's existing `overflow-hidden`
// glow wrapper (see section-band.tsx / profile-hero.tsx) so positioning is
// scoped to that section instead of the whole page.
export function DecorativeIcons({ icons }: { icons: IconSpec[] }) {
  return (
    <>
      {icons.map(({ Icon, className }, i) => (
        <Icon
          key={i}
          aria-hidden
          strokeWidth={1.5}
          className={cn(
            "absolute text-[var(--accent-a)] opacity-[0.14] dark:opacity-[0.18]",
            className
          )}
        />
      ))}
    </>
  );
}
