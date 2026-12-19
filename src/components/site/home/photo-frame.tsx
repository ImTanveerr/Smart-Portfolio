"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useHydratedReducedMotion } from "@/hooks/use-hydrated-reduced-motion";
import { Sway } from "@/components/motion/sway";
import { SiteImage } from "@/components/site/shared/site-image";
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

// The framed profile photo, used in the hero and in About.
export function PhotoFrame({ profile }: { profile: Profile | null }) {
  const shouldReduceMotion = useHydratedReducedMotion();
  const images = [profile?.avatarImage, profile?.avatarImage2].filter((src): src is string =>
    Boolean(src)
  );
  const activeImage = useCyclingImage(images);

  return (
    <Sway swing={2} tilt={14} className="size-full">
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
              <SiteImage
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
    </Sway>
  );
}
