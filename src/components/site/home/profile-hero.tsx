"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Cpu, Rocket, Sparkles } from "lucide-react";
import type { Profile } from "@/generated/prisma/client";
import { ResumePreview } from "@/components/site/shared/resume-preview";
import { Button } from "@/components/ui/button";
import { siteOwner } from "@/lib/site/owner";
import { getSocialLinks } from "@/lib/site/social-links";
import { PhotoFrame } from "@/components/site/home/photo-frame";
import { Sway } from "@/components/motion/sway";
import { useHydratedReducedMotion } from "@/hooks/use-hydrated-reduced-motion";
import { DecorativeIcons } from "@/components/site/layout/decorative-icons";

const heroIcons = [
  { Icon: Sparkles, className: "top-[8%] left-[6%] size-12 -rotate-12" },
  { Icon: Cpu, className: "bottom-[12%] left-[14%] size-14 rotate-6" },
  { Icon: Rocket, className: "top-[15%] right-[10%] size-12 rotate-12" },
];

// A small original mascot for the terminal's walking Easter egg - a round,
// friendly face rather than lucide's boxy "Bot" glyph.
function CuteRobotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <line
        x1="12"
        y1="7"
        x2="12"
        y2="3.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="2.6" r="1.3" fill="currentColor" />
      <rect x="2.6" y="11" width="2.4" height="5" rx="1.2" fill="currentColor" />
      <rect x="19" y="11" width="2.4" height="5" rx="1.2" fill="currentColor" />
      <rect x="5" y="7" width="14" height="13" rx="5.5" fill="currentColor" />
      <circle cx="9.4" cy="13.2" r="1.6" fill="white" />
      <circle cx="14.6" cy="13.2" r="1.6" fill="white" />
      <path
        d="M9.4 16.6c0.9 1 3.3 1 4.2 0"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// Types out each output string in turn - the next line's command only
// appears once the previous line's output finishes - so the terminal reads
// like a session actually running rather than fading in all at once.
// `enabled=false` (reduced-motion) reveals everything immediately.
function useTypewriterSequence(outputs: string[], enabled: boolean, speed = 18) {
  const [revealed, setRevealed] = useState<number[]>(() => outputs.map(() => 0));
  const [activeIndex, setActiveIndex] = useState(0);
  const key = outputs.join("\n");

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let segIndex = 0;
    let charIndex = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    function tick() {
      if (cancelled || segIndex >= outputs.length) return;
      charIndex += 1;
      setRevealed((prev) => {
        const next = [...prev];
        next[segIndex] = charIndex;
        return next;
      });
      if (charIndex >= outputs[segIndex].length) {
        segIndex += 1;
        charIndex = 0;
        setActiveIndex(segIndex);
        timeoutId = setTimeout(tick, 420);
      } else {
        timeoutId = setTimeout(tick, speed);
      }
    }

    timeoutId = setTimeout(tick, 400);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, speed]);

  if (!enabled) {
    return { revealed: outputs.map((s) => s.length), activeIndex: outputs.length };
  }
  return { revealed, activeIndex };
}

type Skill = { id: string; name: string };

export function ProfileHero({
  profile,
  skills = [],
  projectSlugs = [],
}: {
  profile: Profile | null;
  skills?: Skill[];
  projectSlugs?: string[];
}) {
  const shouldReduceMotion = useHydratedReducedMotion();
  const name = profile?.name || siteOwner.name;
  const title = profile?.title || siteOwner.title;
  const contactLinks = getSocialLinks(profile);

  // Adds to the intro above it rather than repeating it, and only ever shows
  // real content: a line with nothing to print is left out.
  const lines = [
    { command: "ls", arg: "projects/", out: projectSlugs.slice(0, 4).join("  ") },
    {
      command: "cat",
      arg: "stack.txt",
      out: skills
        .slice(0, 8)
        .map((skill) => skill.name)
        .join(", "),
    },
  ].filter((line) => line.out);
  const { revealed, activeIndex } = useTypewriterSequence(
    lines.map((l) => l.out),
    !shouldReduceMotion
  );

  return (
    <section className="relative -mt-6 overflow-hidden md:-mt-8">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 size-[46rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(closest-side,var(--accent-a),transparent)] opacity-[0.05] blur-3xl dark:opacity-[0.08]" />
        <DecorativeIcons icons={heroIcons} />
      </div>

      <div className="relative mx-auto grid max-w-6xl gap-10 px-6 pt-16 pb-14 md:grid-cols-[1.3fr_1fr] md:items-center md:gap-12 md:pt-24">
        {/* Intro, then a terminal card with real project and skill data
            rendered as a simulated shell session. Wrapped in its own
            (non-clipping) relative box so the walking mascot below can
            patrol just outside the card's border without being cut off by
            the card's own `overflow-hidden`. */}
        <div className="space-y-8">
          {/* Plain server-rendered text, not typed out: this is what search
              engines index and what a recruiter reads in the first seconds. */}
          <div className="space-y-5">
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-balance sm:text-5xl hero-enter">
              {name}
            </h1>
            <p className="font-heading text-xl font-semibold text-[var(--accent-a)] sm:text-2xl hero-enter [animation-delay:90ms]">
              {title}
            </p>
            {profile?.description && (
              <p className="max-w-xl text-lg text-pretty text-muted-foreground hero-enter [animation-delay:180ms]">
                {profile.description}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-1 hero-enter [animation-delay:270ms]">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link href="/projects" />}
                className="group rounded-full bg-[var(--accent-b)] text-white hover:bg-[var(--accent-b)] hover:opacity-90"
              >
                <span className="underline-grow">View my work</span>
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Button>
              {profile?.resumeUrl && <ResumePreview size="lg" className="rounded-full" />}
              <Button
                size="lg"
                variant="ghost"
                nativeButton={false}
                render={<Link href="/contact" />}
                className="rounded-full"
              >
                <span className="underline-grow">Contact me</span>
              </Button>
            </div>
          </div>

          {lines.length > 0 && (
            <div className="relative">
              {/* A little mascot that patrols just outside the terminal's
                  border, corner to corner, forever - a solid badge (not just a
                  thin icon) so it actually reads at a glance, with its own
                  bounce/waddle loop layered on top of the walk so it visibly
                  animates even mid-edge, not just when it changes direction.
                  Purely decorative, so it's skipped under reduced motion. */}
              {!shouldReduceMotion && (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute z-20 -ml-4 -mt-4"
                  animate={{
                    top: ["-4%", "-4%", "101%", "101%", "-4%"],
                    left: ["0%", "100%", "100%", "0%", "0%"],
                  }}
                  transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "linear",
                    times: [0, 0.25, 0.5, 0.75, 1],
                  }}
                >
                  <motion.div
                    animate={{ y: [0, -5, 0], rotate: [-8, 8, -8] }}
                    transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
                    className="flex size-8 items-center justify-center rounded-full bg-[var(--accent-a)] shadow-lg shadow-[var(--accent-a)]/40 ring-2 ring-white/70 dark:ring-black/40"
                  >
                    <CuteRobotIcon className="size-5 text-white" />
                  </motion.div>
                </motion.div>
              )}

              <Sway swing={0.7} tilt={6}>
                <motion.div
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
                  className="glass relative overflow-hidden rounded-xl shadow-2xl shadow-black/10 dark:shadow-black/40"
                >
                  <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3">
                    <span className="size-2.5 rounded-full bg-[var(--accent-a)]" />
                    <span className="size-2.5 rounded-full bg-[var(--accent-b)]" />
                    <span className="size-2.5 rounded-full bg-[var(--accent-c)]" />
                    <span className="ml-2 font-mono text-xs text-muted-foreground">
                      ~/portfolio/hero.sh
                    </span>
                    <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                      <span
                        aria-hidden
                        className="size-1.5 animate-pulse rounded-full bg-[var(--accent-a)]"
                      />
                      zsh
                    </span>
                  </div>

                  <div className="space-y-4 px-5 py-6 font-mono text-sm sm:px-6 sm:py-8 sm:text-base">
                    {lines.map((l, i) => {
                      const started = i <= activeIndex;
                      const typing = i === activeIndex && revealed[i] < l.out.length;
                      if (!started) return null;

                      return (
                        <div key={l.command + l.arg}>
                          <p className="text-muted-foreground">
                            <span className="text-[var(--accent-a)]">visitor@portfolio</span>
                            <span>:~$ </span>
                            <span className="text-foreground">{l.command}</span>
                            {l.arg && <span className="text-[var(--accent-b)]"> {l.arg}</span>}
                          </p>
                          <p className="mt-1 text-pretty text-foreground">
                            <span className="text-muted-foreground">{">"}</span>{" "}
                            {l.out.slice(0, i === activeIndex ? revealed[i] : l.out.length)}
                            {typing && (
                              <span
                                aria-hidden
                                className="ml-0.5 inline-block h-4 w-[3px] translate-y-0.5 animate-pulse bg-[var(--accent-a)]"
                              />
                            )}
                          </p>
                        </div>
                      );
                    })}

                    {activeIndex >= lines.length && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="text-[var(--accent-a)]">visitor@portfolio</span>
                        <span className="text-muted-foreground">:~$</span>
                        <span aria-hidden className="h-4 w-2 animate-pulse bg-[var(--accent-a)]" />
                        <span className="sr-only">Ready</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              </Sway>
            </div>
          )}
        </div>

        {/* Framed photo + contact links. */}
        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98], delay: 0.2 }}
          className="mx-auto w-full max-w-xs space-y-4"
        >
          <div className="relative aspect-[4/5] w-full">
            <PhotoFrame profile={profile} />
          </div>

          {contactLinks.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {contactLinks.map((link) => (
                <Button
                  key={link.label}
                  variant="ghost"
                  size="icon-lg"
                  nativeButton={false}
                  aria-label={link.label}
                  className="size-10 rounded-full border border-border/60 text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-[var(--accent-a)]/40 hover:bg-muted hover:text-foreground [&_svg]:size-4"
                  render={
                    <a
                      href={link.href}
                      target={link.href.startsWith("http") ? "_blank" : undefined}
                      rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    />
                  }
                >
                  <link.icon />
                </Button>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {skills.length > 0 && (
        <div
          aria-hidden
          className="relative mt-2 overflow-hidden border-y border-border/60 bg-muted/20 py-3"
        >
          <div className="animate-marquee flex w-max gap-3 font-mono text-xs whitespace-nowrap text-muted-foreground">
            {[...skills, ...skills].map((skill, i) => (
              <span key={`${skill.id}-${i}`} className="flex items-center gap-3">
                {skill.name}
                <span aria-hidden className="size-1 rounded-full bg-[var(--accent-a)]" />
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
