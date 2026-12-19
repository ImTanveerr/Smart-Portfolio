import { Sway } from "@/components/motion/sway";
import Link from "next/link";
import { SiteImage } from "@/components/site/shared/site-image";
import { ArrowLeft, ArrowRight, Code, ExternalLink } from "lucide-react";
import { PROJECT_DEMOS } from "@/lib/site/demos";
import { MarkdownContent } from "@/components/site/shared/markdown-content";
import { ProjectImpact } from "@/components/site/projects/project-impact";
import { TagPills } from "@/components/site/shared/tag-pills";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { ProjectContents } from "@/components/site/projects/project-contents";
import type { Project, Tag } from "@/generated/prisma/client";

export function ProjectArticle({ project }: { project: Project & { techStack: Tag[] } }) {
  const demo = PROJECT_DEMOS[project.slug];

  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        <span className="underline-grow">All projects</span>
      </Link>

      {project.coverImage && (
        <Reveal scale={0.97}>
          <Sway swing={0.7} tilt={6}>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border">
              <SiteImage
                src={project.coverImage}
                alt={project.title}
                fill
                priority
                sizes="(min-width: 768px) 42rem, 100vw"
                className="object-cover"
              />
            </div>
          </Sway>
        </Reveal>
      )}

      <Reveal delay={0.05} className="space-y-3">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{project.title}</h1>
        <p className="text-lg text-muted-foreground">{project.summary}</p>
        <ProjectImpact>{project.impact}</ProjectImpact>
      </Reveal>

      <Reveal delay={0.1}>
        <TagPills tags={project.techStack} basePath="/projects" />
      </Reveal>

      {(project.repoUrl || project.liveUrl) && (
        <div className="flex flex-wrap gap-3">
          {project.repoUrl && (
            <Button
              variant="outline"
              nativeButton={false}
              render={<a href={project.repoUrl} target="_blank" rel="noopener noreferrer" />}
            >
              <Code />
              <span className="underline-grow">Source code</span>
            </Button>
          )}
          {project.liveUrl && (
            <Button
              nativeButton={false}
              render={<a href={project.liveUrl} target="_blank" rel="noopener noreferrer" />}
              className="bg-gradient-to-r from-[var(--accent-a)] to-[var(--accent-b)] text-white hover:opacity-90"
            >
              <ExternalLink />
              <span className="underline-grow">Live site</span>
            </Button>
          )}
        </div>
      )}

      {demo && (
        <Sway swing={0.7} tilt={6}>
          <Link
            href={demo.href}
            className="glass group flex items-center justify-between gap-4 rounded-xl p-5 transition-all hover:border-[var(--accent-a)]/40"
          >
            <span className="space-y-1">
              <span className="block font-heading text-lg font-bold tracking-tight">
                <span className="underline-grow">{demo.title}</span>
              </span>
              <span className="block text-muted-foreground">{demo.description}</span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-[var(--accent-a)] transition-transform group-hover:translate-x-1" />
          </Link>
        </Sway>
      )}

      <ProjectContents content={project.description} />

      <Reveal delay={0.15}>
        <MarkdownContent content={project.description} />
      </Reveal>
    </article>
  );
}
