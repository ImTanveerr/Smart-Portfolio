import { StaggerGroup, StaggerItem } from "@/components/motion/stagger";
import { parseFlow } from "@/lib/content/case-study";

// Draws a ```flow block from Markdown as numbered steps joined by a line.
export function FlowDiagram({ source }: { source: string }) {
  const steps = parseFlow(source);

  return (
    <div role="list" className="not-prose glass my-8 rounded-xl p-5 sm:p-6">
      <StaggerGroup>
        {steps.map(({ who, what }, i) => (
          <StaggerItem key={i} className="group">
            <div role="listitem" className="relative flex gap-4 pb-6 group-last:pb-0">
              {i < steps.length - 1 && (
                <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />
              )}
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[var(--accent-a)] font-mono text-sm text-[var(--accent-a)]"
              >
                {i + 1}
              </span>
              <div className="min-w-0 pt-0.5">
                {who && <p className="font-mono text-sm text-[var(--accent-a)]">{who}</p>}
                <p className="text-base">{what}</p>
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </div>
  );
}
