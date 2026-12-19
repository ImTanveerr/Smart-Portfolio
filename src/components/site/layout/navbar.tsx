"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { getInitials } from "@/lib/initials";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { useActiveSection } from "@/hooks/use-active-section";

export type NavSection = { id: string; label: string };

// `sections` lists what the home page actually renders, so the menu never
// links to a section that was left out for having no content.
export function Navbar({ name, sections }: { name: string; sections: NavSection[] }) {
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections]);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const activeSection = useActiveSection(isHome ? sectionIds : []);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <div
        className={cn(
          "glass-strong relative mx-auto flex max-w-4xl items-center justify-between rounded-full px-3 py-2 transition-shadow duration-300 sm:px-4",
          scrolled && "shadow-lg shadow-black/10 dark:shadow-black/30"
        )}
      >
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-a)] to-[var(--accent-b)] text-xs font-semibold text-white">
            {getInitials(name)}
          </span>
          <span className="hidden font-heading text-sm font-semibold tracking-tight whitespace-nowrap sm:inline">
            {name}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 font-mono text-xs lg:flex">
          {sections.map((link) => {
            const isActive = isHome && activeSection === link.id;
            return (
              <Link
                key={link.id}
                href={`/#${link.id}`}
                className={cn(
                  "relative rounded-full px-2.5 py-1.5 whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground",
                  isActive && "text-foreground"
                )}
              >
                {isActive && (
                  // Same layoutId across renders = framer-motion animates
                  // the pill sliding from the old active link to this one,
                  // instead of it just popping into place.
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-full bg-muted"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="underline-grow relative">{link.label}</span>
              </Link>
            );
          })}
          <div className="ml-1 flex items-center gap-2 border-l border-border pl-2">
            <ThemeToggle />
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/contact" />}
              className="rounded-full bg-gradient-to-r from-[var(--accent-a)] to-[var(--accent-b)] text-white hover:opacity-90"
            >
              <span className="underline-grow">Contact me</span>
            </Button>
          </div>
        </nav>

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="glass-strong mx-auto mt-2 max-w-4xl overflow-hidden rounded-2xl shadow-lg lg:hidden"
          >
            <div className="flex flex-col gap-1 p-2">
              {sections.map((link) => (
                <Link
                  key={link.id}
                  href={`/#${link.id}`}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3 py-2 font-mono text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    isHome && activeSection === link.id && "bg-muted text-foreground"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Button
                size="sm"
                nativeButton={false}
                onClick={() => setMobileOpen(false)}
                render={<Link href="/contact" />}
                className="mt-1 rounded-full bg-gradient-to-r from-[var(--accent-a)] to-[var(--accent-b)] text-white hover:opacity-90"
              >
                <span className="underline-grow">Contact me</span>
              </Button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
