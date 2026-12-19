"use server";

import { prisma } from "@/lib/prisma";
import { projectSchema, type ProjectFormValues } from "@/lib/validations";
import { resolveTags } from "@/lib/content/tags";
import { requireAdmin } from "@/lib/auth/require-admin";
import { revalidateSite } from "@/lib/content/revalidate";
import type { ActionResult } from "@/lib/actions/types";

export async function createProject(values: ProjectFormValues): Promise<ActionResult> {
  await requireAdmin();

  const parsed = projectSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;

  const existing = await prisma.project.findUnique({ where: { slug: data.slug } });
  if (existing) {
    return { error: "A project with this slug already exists." };
  }

  const techStack = await resolveTags(data.techStack);

  await prisma.project.create({
    data: {
      title: data.title,
      slug: data.slug,
      summary: data.summary,
      impact: data.impact || null,
      description: data.description,
      coverImage: data.coverImage || null,
      repoUrl: data.repoUrl || null,
      liveUrl: data.liveUrl || null,
      featured: data.featured,
      order: data.order,
      techStack: { connect: techStack },
    },
  });

  revalidateSite();
  return { success: true };
}

export async function updateProject(id: string, values: ProjectFormValues): Promise<ActionResult> {
  await requireAdmin();

  const parsed = projectSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;

  const existing = await prisma.project.findUnique({ where: { slug: data.slug } });
  if (existing && existing.id !== id) {
    return { error: "A project with this slug already exists." };
  }

  const techStack = await resolveTags(data.techStack);

  await prisma.project.update({
    where: { id },
    data: {
      title: data.title,
      slug: data.slug,
      summary: data.summary,
      impact: data.impact || null,
      description: data.description,
      coverImage: data.coverImage || null,
      repoUrl: data.repoUrl || null,
      liveUrl: data.liveUrl || null,
      featured: data.featured,
      order: data.order,
      techStack: { set: techStack },
    },
  });

  revalidateSite();
  return { success: true };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  await requireAdmin();

  await prisma.project.delete({ where: { id } });

  revalidateSite();
  return { success: true };
}
