import { Sway } from "@/components/motion/sway";
import Link from "next/link";
import { SiteImage } from "@/components/site/shared/site-image";
import { ArrowUpRight, FolderGit2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ProjectImpact } from "@/components/site/projects/project-impact";
import { Badge } from "@/components/ui/badge";

type ProjectCardData = {
  slug: string;
  title: string;
  summary: string;
  impact: string | null;
  coverImage: string | null;
  techStack: { name: string; slug: string }[];
};

export function ProjectCard({ project, index }: { project: ProjectCardData; index?: number }) {
  return (
    <Sway className="h-full">
      <Link href={`/projects/${project.slug}`} className="group block h-full">
        <Card className="glass h-full gap-0 py-0 ring-0 transition-[border-color,box-shadow] duration-300 hover:border-[var(--accent-a)]/40 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/30">
          <div className="relative aspect-video w-full overflow-hidden rounded-t-xl bg-muted">
            {project.coverImage ? (
              <SiteImage
                src={project.coverImage}
                alt={project.title}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex size-full items-center justify-center">
                <FolderGit2 className="size-8 text-muted-foreground" strokeWidth={1.5} />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            {typeof index === "number" && (
              <span className="glass-strong absolute top-3 left-3 flex size-8 items-center justify-center rounded-full font-mono text-xs text-foreground">
                {String(index).padStart(2, "0")}
              </span>
            )}
            <span className="absolute right-3 bottom-3 flex size-8 translate-y-2 items-center justify-center rounded-full bg-white text-black opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              <ArrowUpRight className="size-4" />
            </span>
          </div>
          <CardContent className="space-y-2 py-4">
            <h2 className="font-heading text-lg font-semibold tracking-tight group-hover:text-[var(--accent-a)] dark:group-hover:text-[var(--accent-b)]">
              <span className="underline-grow">{project.title}</span>
            </h2>
            <p className="line-clamp-2 text-base text-muted-foreground">{project.summary}</p>
            <ProjectImpact>{project.impact}</ProjectImpact>
            {project.techStack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.techStack.map((tag) => (
                  <Badge key={tag.slug} variant="secondary" className="font-mono">
                    {tag.name}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </Link>
    </Sway>
  );
}
