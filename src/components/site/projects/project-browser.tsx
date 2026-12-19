"use client";

import type { ComponentProps } from "react";
import { ProjectCard } from "@/components/site/projects/project-card";
import { AnimatedGrid } from "@/components/motion/animated-list";
import { TagFilter, useActiveTag } from "@/components/site/shared/tag-filter";
import { collectTags } from "@/lib/content/filter-by-tag";

type Project = ComponentProps<typeof ProjectCard>["project"] & { id: string };

export function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <AnimatedGrid items={projects} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {(project) => <ProjectCard project={project} />}
    </AnimatedGrid>
  );
}

export function ProjectBrowser({ projects }: { projects: Project[] }) {
  const tags = collectTags(projects.map((project) => project.techStack));
  const active = useActiveTag(tags);
  const visible = active
    ? projects.filter((project) => project.techStack.some((tag) => tag.slug === active))
    : projects;

  return (
    <div className="space-y-8">
      <TagFilter tags={tags} active={active} basePath="/projects" />
      <ProjectGrid projects={visible} />
    </div>
  );
}
