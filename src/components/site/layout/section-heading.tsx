import { DrawnLine } from "@/components/motion/drawn-line";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  index,
  title,
  action,
  className,
}: {
  // Case-study-style numbering ("01", "02"...) rendered as a large outlined
  // numeral beside the heading - a common modern-portfolio device that also
  // gives each section a distinct anchor point when scanning the page.
  index?: string;
  title: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-4 gap-y-2", className)}>
      <div className="flex items-start gap-3 sm:gap-4">
        {index && (
          <span
            aria-hidden
            className="hidden select-none pt-1 font-heading text-5xl font-bold text-transparent opacity-40 [-webkit-text-stroke:1.5px_var(--accent-a)] sm:block sm:text-6xl"
          >
            {index}
          </span>
        )}
        <div className="space-y-1.5">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {title}
          </h2>
          <DrawnLine
            className="h-1 w-10"
            color="bg-gradient-to-r from-[var(--accent-a)] to-[var(--accent-b)]"
          />
        </div>
      </div>
      {action}
    </div>
  );
}
