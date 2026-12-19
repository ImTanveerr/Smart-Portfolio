import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectArticle } from "@/components/site/projects/project-article";
import { getProjectBySlug, getProjects } from "@/lib/content/queries";

export const revalidate = 3600;

// Prerender everything that exists at build time; anything published later is
// rendered on its first visit and cached from then on.
export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: project.title,
      description: project.summary,
      images: [project.coverImage ?? "/og"],
    },
  };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  return <ProjectArticle project={project} />;
}
