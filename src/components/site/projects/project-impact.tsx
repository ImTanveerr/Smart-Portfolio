import { CircleCheck } from "lucide-react";

// The one line that says why a project matters, in plain words.
export function ProjectImpact({ children }: { children: string | null }) {
  if (!children) return null;
  return (
    <p className="flex gap-2 text-base font-medium text-foreground">
      <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-[var(--accent-a)]" />
      {children}
    </p>
  );
}
