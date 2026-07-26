import type { Metadata } from "next";
import Link from "next/link";
import { FolderGit2, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProjectCard } from "@/components/site/project-card";
import { EmptyState } from "@/components/site/empty-state";
import { Reveal } from "@/components/site/reveal";
import { StaggerGroup, StaggerItem } from "@/components/site/stagger";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Projects",
  description: "Software projects I've built.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;

  const projects = await prisma.project.findMany({
    where: tag ? { techStack: { some: { slug: tag } } } : undefined,
    orderBy: { order: "asc" },
    include: { techStack: true },
  });

  return (
    <div className="space-y-8">
      <Reveal className="space-y-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Projects</h1>
        <p className="text-lg text-muted-foreground">Things I&apos;ve built.</p>
      </Reveal>

      {tag && (
        <Link href="/projects" className="inline-block">
          <Badge variant="secondary" className="gap-1">
            {tag}
            <X className="size-3" />
          </Badge>
        </Link>
      )}

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title={tag ? `No projects tagged "${tag}"` : "No projects yet"}
          description={tag ? undefined : "Add one from the admin panel."}
        />
      ) : (
        <StaggerGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <StaggerItem key={project.id}>
              <ProjectCard project={project} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}
