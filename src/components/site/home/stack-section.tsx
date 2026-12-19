"use client";

import { useState } from "react";
import {
  Boxes,
  Braces,
  Database,
  PanelsTopLeft,
  Server,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { motion } from "framer-motion";
import { AnimatedGrid } from "@/components/motion/animated-list";
import { Sway } from "@/components/motion/sway";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { SKILL_CATEGORIES, SKILL_CATEGORY_LABELS, type SkillFormValues } from "@/lib/validations";
import type { SkillIcon } from "@/lib/site/skill-icons";

type Category = SkillFormValues["category"];
type Skill = { id: string; name: string; category: Category; icon: SkillIcon | null };

// For skills without a logo of their own.
const FALLBACK_ICONS: Record<Category, LucideIcon> = {
  LANGUAGE: Braces,
  FRONTEND: PanelsTopLeft,
  BACKEND: Server,
  DATABASE: Database,
  TOOLS: Wrench,
  OTHER: Boxes,
};

function Logo({ skill }: { skill: Skill }) {
  if (!skill.icon) {
    const Fallback = FALLBACK_ICONS[skill.category];
    return <Fallback aria-hidden className="size-7 shrink-0 text-muted-foreground" />;
  }
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-7 shrink-0 transition-transform duration-300 group-hover:scale-110"
      fill={skill.icon.color ?? "currentColor"}
    >
      <path d={skill.icon.path} />
    </svg>
  );
}

export function StackSection({ skills }: { skills: Skill[] }) {
  const [active, setActive] = useState<Category | null>(null);

  // A category with nothing in it gets no button.
  const filters = [
    { value: null, label: "All", count: skills.length },
    ...SKILL_CATEGORIES.map((category) => ({
      value: category,
      label: SKILL_CATEGORY_LABELS[category],
      count: skills.filter((skill) => skill.category === category).length,
    })).filter((filter) => filter.count > 0),
  ];
  const groups = SKILL_CATEGORIES.filter((category) => !active || category === active);
  const visible = groups.flatMap((category) =>
    skills.filter((skill) => skill.category === category)
  );

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {filters.map(({ value, label, count }) => (
          <button
            key={label}
            type="button"
            aria-pressed={value === active}
            onClick={() => setActive(value)}
            className={cn(
              "relative rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-[var(--accent-a)]/40 hover:text-foreground",
              value === active && "border-[var(--accent-b)] text-white hover:text-white"
            )}
          >
            {value === active && (
              <motion.span
                layoutId="stack-filter"
                className="absolute inset-0 rounded-full bg-[var(--accent-b)]"
                transition={SPRING}
              />
            )}
            <span className="relative">
              {label} <span className="ml-1 font-mono text-xs opacity-80">{count}</span>
            </span>
          </button>
        ))}
      </div>

      <AnimatedGrid
        items={visible}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {(skill) => (
          <Sway swing={2.5} tilt={16} lift={6} className="h-full">
            <div className="group glass flex h-full flex-col gap-3 rounded-xl px-4 py-3 transition-colors hover:border-[var(--accent-a)]/40 sm:flex-row sm:items-center">
              <Logo skill={skill} />
              <div className="min-w-0">
                <p className="font-medium break-words">{skill.name}</p>
                <p className="text-sm text-muted-foreground">
                  {SKILL_CATEGORY_LABELS[skill.category]}
                </p>
              </div>
            </div>
          </Sway>
        )}
      </AnimatedGrid>
    </div>
  );
}
