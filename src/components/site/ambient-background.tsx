import {
  Boxes,
  Braces,
  Code2,
  GitBranch,
  Layers,
  Sparkles,
  Terminal,
} from "lucide-react";
import { DecorativeIcons } from "@/components/site/decorative-icons";

// Rendered once (see admin/layout.tsx and (public)/layout.tsx), behind
// every page on the site. `fixed` (not `absolute`) so it stays put during
// scroll instead of moving with content.
//
// Kept deliberately subtle now that the accent palette is a single red
// rather than several distinct hues - at the old opacities one color reads
// as an overpowering wash rather than ambient depth. A few large,
// slow-drifting blobs plus a fine film-grain texture on top so it doesn't
// look like a flat gradient.
const NOISE_BACKGROUND =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

// Same handful of glyphs pinned at fixed viewport positions everywhere -
// admin and public alike - so every page reads as part of the same site
// instead of just the homepage getting the decorative treatment.
const backgroundIcons = [
  { Icon: Sparkles, className: "top-[8%] left-[4%] size-11 -rotate-12" },
  { Icon: Code2, className: "top-[14%] right-[6%] size-12 rotate-6" },
  { Icon: Terminal, className: "bottom-[20%] left-[5%] size-11 rotate-6" },
  { Icon: Braces, className: "bottom-[10%] right-[5%] size-12 -rotate-6" },
  { Icon: Layers, className: "top-[55%] left-[2%] size-10 rotate-12" },
  { Icon: GitBranch, className: "top-[48%] right-[3%] size-10 -rotate-12" },
  { Icon: Boxes, className: "bottom-[42%] left-[45%] size-9 rotate-6" },
];

export function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="animate-drift absolute top-[-20%] left-[8%] size-[46rem] rounded-full bg-[radial-gradient(closest-side,var(--accent-a),transparent)] opacity-[0.07] blur-3xl dark:opacity-[0.09]" />
      <div
        className="animate-drift absolute top-[10%] right-[-12%] size-[40rem] rounded-full bg-[radial-gradient(closest-side,var(--accent-b),transparent)] opacity-[0.06] blur-3xl dark:opacity-[0.08]"
        style={{ animationDelay: "-4s", animationDuration: "20s" }}
      />
      <div
        className="animate-drift absolute top-[45%] left-[-14%] size-[36rem] rounded-full bg-[radial-gradient(closest-side,var(--accent-c),transparent)] opacity-[0.05] blur-3xl dark:opacity-[0.07]"
        style={{ animationDelay: "-9s", animationDuration: "18s" }}
      />
      <div
        className="animate-drift absolute bottom-[-18%] right-[10%] size-[38rem] rounded-full bg-[radial-gradient(closest-side,var(--accent-a),transparent)] opacity-[0.05] blur-3xl dark:opacity-[0.08]"
        style={{ animationDelay: "-13s", animationDuration: "22s" }}
      />
      <div
        className="animate-drift absolute bottom-[5%] left-[30%] size-[28rem] rounded-full bg-[radial-gradient(closest-side,var(--accent-b),transparent)] opacity-[0.04] blur-3xl dark:opacity-[0.06]"
        style={{ animationDelay: "-6s", animationDuration: "24s" }}
      />
      <DecorativeIcons icons={backgroundIcons} />
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06]"
        style={{
          backgroundImage: NOISE_BACKGROUND,
          backgroundRepeat: "repeat",
          backgroundSize: "120px 120px",
        }}
      />
    </div>
  );
}
