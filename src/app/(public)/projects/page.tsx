import type { Metadata } from "next";
import { Suspense } from "react";
import { FolderGit2 } from "lucide-react";
import { getProjects } from "@/lib/content/queries";
import { ProjectBrowser, ProjectGrid } from "@/components/site/projects/project-browser";
import { EmptyState } from "@/components/site/shared/empty-state";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Projects",
  description: "Software projects I've built.",
  alternates: { canonical: "/projects" },
};

export const revalidate = 3600;

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="space-y-8">
      <Reveal className="space-y-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Projects</h1>
        <p className="text-lg text-muted-foreground">Things I&apos;ve built.</p>
      </Reveal>

      {projects.length === 0 ? (
        <EmptyState icon={FolderGit2} title="Projects are on their way" />
      ) : (
        // The unfiltered grid is what gets prerendered; the filter needs the URL.
        <Suspense fallback={<ProjectGrid projects={projects} />}>
          <ProjectBrowser projects={projects} />
        </Suspense>
      )}
    </div>
  );
}
