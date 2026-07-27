"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { User } from "lucide-react";
import type { Profile } from "@/generated/prisma/client";

// Cycles through the profile's two optional photos on a timer. With 0 or 1
// image there's nothing to cycle to, so the interval is skipped entirely
// and this just returns the single image (or undefined) unchanged.
function useCyclingImage(images: string[], intervalMs = 3000) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % images.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [images.length, intervalMs]);

  return images[index];
}

// The one framed-photo visual used everywhere: as the static fallback inside
// each slot (mobile, and briefly before the travel overlay measures) and as
// the travelling overlay itself on desktop.
export function PhotoFrame({ profile }: { profile: Profile | null }) {
  const shouldReduceMotion = useReducedMotion();
  const images = [profile?.avatarImage, profile?.avatarImage2].filter(
    (src): src is string => Boolean(src)
  );
  const activeImage = useCyclingImage(images);

  return (
    <div className="relative size-full overflow-hidden rounded-2xl border-2 border-[var(--accent-a)]/60 bg-muted">
      <span
        aria-hidden
        className="absolute -top-1.5 -left-1.5 size-5 border-t-2 border-l-2 border-[var(--accent-a)]"
      />
      <span
        aria-hidden
        className="absolute -top-1.5 -right-1.5 size-5 border-t-2 border-r-2 border-[var(--accent-a)]"
      />
      <span
        aria-hidden
        className="absolute -bottom-1.5 -left-1.5 size-5 border-b-2 border-l-2 border-[var(--accent-a)]"
      />
      <span
        aria-hidden
        className="absolute -right-1.5 -bottom-1.5 size-5 border-r-2 border-b-2 border-[var(--accent-a)]"
      />

      {activeImage ? (
        <AnimatePresence mode="sync">
          <motion.div
            key={activeImage}
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <Image
              src={activeImage}
              alt={profile?.name ?? "Profile"}
              fill
              priority
              sizes="20rem"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      ) : (
        <div className="flex size-full items-center justify-center">
          <User className="size-16 text-muted-foreground" strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}

type Targets = {
  heroLeft: number;
  aboutLeft: number;
  w: number;
  h: number;
  // Raw scroll-pixel breakpoints (document coordinates), not normalized
  // progress - see the note below on why.
  sHeroTrigger: number;
  sAboutTrigger: number;
  // Viewport-top values at each named point in the journey.
  heroTopAtZero: number;
  heroTopAtTrigger: number;
  aboutTopAtTrigger: number;
};

// A small floating badge in the corner of the viewport - genuinely empty
// screen space on any desktop-width layout, so it never sits on top of the
// centered content column no matter how the page is laid out.
const CORNER_W = 84;
const CORNER_H = 105; // keeps the 4:5 photo aspect ratio
const CORNER_MARGIN = 20;
// How much scroll (in px) the fly-to-corner / fly-to-about transitions take.
const FLY_DISTANCE = 140;

// Wraps everything from the hero through About. On desktop it measures two
// empty marker boxes - #hero-photo-slot and #about-photo-slot (see
// profile-hero.tsx and page.tsx) - once, then draws the single real photo
// as a `position: fixed` overlay (viewport coordinates throughout, not CSS
// `position: sticky`) so it can fly from the hero's spot to a small corner
// badge - well clear of Skills/Projects/Blog - and park there while the
// user scrolls through them, then fly down into About's spot at the end.
//
// This is driven off raw scroll pixels rather than framer-motion's
// normalized `scrollYProgress`, because there's a navbar above the hero:
// `scrollYProgress` only starts moving once the container's top edge
// reaches the viewport's top edge, which happens some pixels *after* the
// page loads - during that gap the container hasn't started "tracking" yet
// but the photo would already be clamped to its post-gap position, so it'd
// sit a bit too high in the hero and, symmetrically, a bit too low once it
// lands in About. Using the actual scroll position as the interpolation
// input instead makes every breakpoint line up with where the slot really
// is at that exact scroll amount, so there's no gap to begin with.
//
// Each slot keeps its own static PhotoFrame underneath as a fallback for
// mobile (where the overlay is disabled) and for the instant before this
// effect has measured.
export function HomePhotoTravel({ profile, children }: { profile: Profile | null; children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [targets, setTargets] = useState<Targets | null>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");

    function measure() {
      const container = containerRef.current;
      const start = document.getElementById("hero-photo-slot");
      const end = document.getElementById("about-photo-slot");
      const blogSection = document.getElementById("blog");
      if (!mql.matches || !container || !start || !end || !blogSection) {
        setTargets(null);
        return;
      }
      const scrollY = window.scrollY;
      const containerRect = container.getBoundingClientRect();
      const startRect = start.getBoundingClientRect();
      const endRect = end.getBoundingClientRect();
      const blogSectionRect = blogSection.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // Absolute document offsets - independent of scroll position at the
      // moment we happen to measure, so re-measuring later (on resize) is
      // always safe.
      const containerDocTop = containerRect.top + scrollY;
      const heroDocTop = startRect.top + scrollY;
      const aboutDocTop = endRect.top + scrollY;
      const blogSectionDocTop = blogSectionRect.top + scrollY;
      const sHeroTrigger = containerDocTop;
      // Land the photo by the time the Blog section is reached - earlier
      // than About itself - so it's already settled in place and the user
      // sees the finished About layout right away instead of it still
      // flying in. Same clearance below the navbar as scroll-mt-24.
      const sAboutTrigger = blogSectionDocTop - 96;

      setViewport({ width: window.innerWidth, height: viewportHeight });
      setTargets({
        // Horizontal scroll position never changes, so the slots' viewport
        // `left` is already the value to use throughout (this is a
        // `position: fixed` overlay, so `left` must be a viewport
        // coordinate, not an offset relative to the container).
        heroLeft: startRect.left,
        aboutLeft: endRect.left,
        w: startRect.width,
        h: startRect.height,
        sHeroTrigger,
        sAboutTrigger,
        heroTopAtZero: heroDocTop, // viewport top of the hero slot when scrollY = 0
        heroTopAtTrigger: heroDocTop - sHeroTrigger, // viewport top when scrollY = sHeroTrigger
        aboutTopAtTrigger: aboutDocTop - sAboutTrigger, // viewport top when scrollY = sAboutTrigger
      });
    }

    measure();
    const resizeObserver = new ResizeObserver(measure);
    if (containerRef.current) resizeObserver.observe(containerRef.current);
    mql.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    return () => {
      resizeObserver.disconnect();
      mql.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollY } = useScroll();

  // Hero sits on the right and About sits on the left, so parking on the
  // left while minimized keeps the whole trip reading as one continuous
  // right-to-left move instead of doubling back.
  const cornerTop = viewport.height - CORNER_MARGIN - CORNER_H;
  const cornerLeft = CORNER_MARGIN;

  // A far-future point tracked at the real 1:1 scroll rate, so that once the
  // photo lands in About it keeps scrolling normally with that content
  // instead of freezing in place while About (and the footer) scroll past
  // underneath it. Any real page is far shorter than this, so within the
  // actual scrollable range this just continues the landed position's slope.
  const FAR = 100000;
  const stops = targets
    ? [
        0,
        targets.sHeroTrigger,
        targets.sHeroTrigger + FLY_DISTANCE,
        targets.sAboutTrigger - FLY_DISTANCE,
        targets.sAboutTrigger,
        targets.sAboutTrigger + FAR,
      ]
    : [0, 1, 2, 3, 4, 5];

  const top = useTransform(
    scrollY,
    stops,
    targets
      ? [
          targets.heroTopAtZero,
          targets.heroTopAtTrigger,
          cornerTop,
          cornerTop,
          targets.aboutTopAtTrigger,
          targets.aboutTopAtTrigger - FAR,
        ]
      : [0, 0, 0, 0, 0, 0]
  );
  const left = useTransform(
    scrollY,
    stops,
    targets
      ? [targets.heroLeft, targets.heroLeft, cornerLeft, cornerLeft, targets.aboutLeft, targets.aboutLeft]
      : [0, 0, 0, 0, 0, 0]
  );
  const width = useTransform(
    scrollY,
    stops,
    targets ? [targets.w, targets.w, CORNER_W, CORNER_W, targets.w, targets.w] : [0, 0, 0, 0, 0, 0]
  );
  const height = useTransform(
    scrollY,
    stops,
    targets ? [targets.h, targets.h, CORNER_H, CORNER_H, targets.h, targets.h] : [0, 0, 0, 0, 0, 0]
  );

  return (
    <div ref={containerRef} className="relative">
      {children}

      {targets && !shouldReduceMotion && (
        <motion.div aria-hidden className="pointer-events-none fixed z-10" style={{ top, left, width, height }}>
          <PhotoFrame profile={profile} />
        </motion.div>
      )}
    </div>
  );
}
