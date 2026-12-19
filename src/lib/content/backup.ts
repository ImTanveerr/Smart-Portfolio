import type { PrismaClient } from "@/generated/prisma/client";

const slugOnly = { select: { slug: true } };

// Everything written in the admin panel. Uploaded images and the resume file
// live on Cloudinary, so only their URLs are included. The admin login is left
// out: it's recreated from .env by `pnpm db:seed`.
export async function createBackup(prisma: PrismaClient) {
  const [profile, tags, projects, posts, skills, sections, tasks, messages] = await Promise.all([
    prisma.profile.findMany(),
    prisma.tag.findMany(),
    prisma.project.findMany({ include: { techStack: slugOnly } }),
    prisma.post.findMany({ include: { tags: slugOnly } }),
    prisma.skill.findMany(),
    prisma.section.findMany({ include: { items: true } }),
    prisma.task.findMany(),
    prisma.contactMessage.findMany(),
  ]);

  return {
    version: 1 as const,
    exportedAt: new Date().toISOString(),
    profile,
    tags,
    projects,
    posts,
    skills,
    sections,
    tasks,
    messages,
  };
}

type Backup = Awaited<ReturnType<typeof createBackup>>;

// Loads a backup into an empty database. Refuses to run over existing content,
// so it can never overwrite anything. All or nothing: a failure part-way
// leaves the database as it was.
export async function restoreBackup(prisma: PrismaClient, backup: Backup) {
  if (backup.version !== 1) throw new Error("This file isn't a backup this version can read.");

  await prisma.$transaction(
    async (tx) => {
      const existing = await Promise.all([
        tx.profile.count(),
        tx.tag.count(),
        tx.project.count(),
        tx.post.count(),
        tx.skill.count(),
        tx.section.count(),
        tx.task.count(),
        tx.contactMessage.count(),
      ]);
      if (existing.some((count) => count > 0)) {
        throw new Error("The database already has content. Restore only works on an empty one.");
      }

      await tx.profile.createMany({ data: backup.profile });
      await tx.tag.createMany({ data: backup.tags });
      await tx.skill.createMany({
        data: backup.skills.map((skill) => ({
          ...skill,
          // Exports made before the categories changed still say "DEVOPS".
          category: (skill.category as string) === "DEVOPS" ? "TOOLS" : skill.category,
        })),
      });
      await tx.task.createMany({ data: backup.tasks });
      await tx.contactMessage.createMany({ data: backup.messages });
      for (const { techStack, ...project } of backup.projects) {
        await tx.project.create({ data: { ...project, techStack: { connect: techStack } } });
      }
      for (const { tags, ...post } of backup.posts) {
        await tx.post.create({ data: { ...post, tags: { connect: tags } } });
      }
      for (const { items, ...section } of backup.sections) {
        await tx.section.create({ data: section });
        await tx.sectionItem.createMany({ data: items });
      }
    },
    { timeout: 60_000 }
  );
}
