"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { TagRef } from "@/lib/content/filter-by-tag";

// Filtering happens in the browser so /projects and /blog can stay static
// pages. Filters are still real links (?tag=slug), so they can be shared.
export function useActiveTag(tags: TagRef[]): string | null {
  const slug = useSearchParams().get("tag");
  return tags.some((tag) => tag.slug === slug) ? slug : null;
}

export function TagFilter({
  tags,
  active,
  basePath,
}: {
  tags: TagRef[];
  active: string | null;
  basePath: "/projects" | "/blog";
}) {
  if (tags.length < 2) return null;

  const options = [{ name: "All", slug: null }, ...tags];
  return (
    <nav aria-label="Filter by tag" className="flex flex-wrap gap-2">
      {options.map((tag) => {
        const isActive = tag.slug === active;
        return (
          <Link
            key={tag.slug ?? "all"}
            href={tag.slug ? `${basePath}?tag=${tag.slug}` : basePath}
            scroll={false}
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "relative rounded-full border border-border px-3 py-1 font-mono text-xs text-muted-foreground transition-colors hover:border-[var(--accent-a)]/40 hover:text-foreground",
              isActive && "border-[var(--accent-a)] text-foreground"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="tag-filter"
                className="absolute inset-0 rounded-full bg-[var(--accent-a)]/15"
                transition={SPRING}
              />
            )}
            <span className="relative">{tag.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
