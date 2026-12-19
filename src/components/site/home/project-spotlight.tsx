import { Sway } from "@/components/motion/sway";
import Link from "next/link";
import { SiteImage } from "@/components/site/shared/site-image";
import { ArrowUpRight, FolderGit2 } from "lucide-react";
import { ProjectImpact } from "@/components/site/projects/project-impact";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type ProjectData = {
  slug: string;
  title: string;
  summary: string;
  impact: string | null;
  coverImage: string | null;
  techStack: { name: string; slug: string }[];
};

// Large alternating left/right rows instead of a repeating card grid - each
// project gets a full-width "spotlight" rather than competing for space in
// a uniform grid cell, closer to a case-study page than a portfolio grid.
export function ProjectSpotlight({ project, index }: { project: ProjectData; index: number }) {
  const reversed = index % 2 === 0;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group grid items-center gap-6 md:grid-cols-2 md:gap-12"
    >
      <Reveal scale={0.95} className={cn(reversed && "md:order-2")}>
        <Sway tilt={10}>
          <div className="glass relative aspect-video w-full overflow-hidden rounded-2xl">
            {project.coverImage ? (
              <SiteImage
                src={project.coverImage}
                alt={project.title}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-muted">
                <FolderGit2 className="size-10 text-muted-foreground" strokeWidth={1.5} />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </div>
        </Sway>
      </Reveal>

      <Reveal delay={0.1} className={cn("space-y-4", reversed && "md:order-1")}>
        <span
          aria-hidden
          className="select-none font-heading text-5xl font-bold text-transparent opacity-40 [-webkit-text-stroke:1.5px_var(--accent-a)] sm:text-6xl"
        >
          {String(index).padStart(2, "0")}
        </span>
        <h3 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          <span className="underline-grow">{project.title}</span>
        </h3>
        <p className="max-w-md text-lg text-muted-foreground">{project.summary}</p>
        <div className="max-w-md">
          <ProjectImpact>{project.impact}</ProjectImpact>
        </div>
        {project.techStack.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.techStack.map((tag) => (
              <Badge key={tag.slug} variant="secondary" className="font-mono">
                {tag.name}
              </Badge>
            ))}
          </div>
        )}
        <span className="inline-flex items-center gap-1.5 font-mono text-sm text-[var(--accent-a)]">
          <span className="underline-grow">View project</span>
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </Reveal>
    </Link>
  );
}
