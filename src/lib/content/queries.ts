import { cache } from "react";
import { prisma } from "@/lib/prisma";

// Public pages are statically cached and refreshed in the background (ISR).
// If the database is unreachable during a refresh the query throws, and
// Next.js keeps serving the last good copy of the page. That's why nothing in
// here catches errors: returning an empty fallback instead would replace a
// good cached page with a blank one.

// `order` is set in the admin form; the creation date breaks ties so projects
// sharing an order still come out in a stable sequence.
const projectOrder = [{ order: "asc" as const }, { createdAt: "desc" as const }];

export function getProjects() {
  return prisma.project.findMany({ orderBy: projectOrder, include: { techStack: true } });
}

export function getFeaturedProjects(take: number) {
  return prisma.project.findMany({
    where: { featured: true },
    orderBy: projectOrder,
    take,
    include: { techStack: true },
  });
}

export function getPublishedPosts(take?: number) {
  return prisma.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    take,
    include: { tags: true },
  });
}

// The detail pages need the same row for both generateMetadata and the page
// body; cache() makes that one query per render.
export const getProjectBySlug = cache((slug: string) =>
  prisma.project.findUnique({ where: { slug }, include: { techStack: true } })
);

export const getPublishedPostBySlug = cache((slug: string) =>
  prisma.post.findFirst({ where: { slug, published: true }, include: { tags: true } })
);

// Sections built in the admin panel. One with no entries yet stays off the site.
export const getCustomSections = cache(() =>
  prisma.section.findMany({
    where: { visible: true, items: { some: {} } },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { items: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] } },
  })
);

// Prefixed so a section named "About" can't clash with a built-in one.
export function customSectionId(slug: string) {
  return `section-${slug}`;
}

// Lets the navbar and home page leave out sections that have no content yet.
export const getContentCounts = cache(async () => {
  const [projects, featuredProjects, posts, skills] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { featured: true } }),
    prisma.post.count({ where: { published: true } }),
    prisma.skill.count(),
  ]);
  return { projects, featuredProjects, posts, skills };
});
