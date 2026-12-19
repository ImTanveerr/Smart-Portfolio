"use server";

import { prisma } from "@/lib/prisma";
import {
  sectionItemSchema,
  sectionSchema,
  type SectionFormValues,
  type SectionItemFormValues,
} from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/require-admin";
import { revalidateSite } from "@/lib/content/revalidate";
import { moveId, type MoveDirection } from "@/lib/reorder";
import { slugify } from "@/lib/slugify";
import type { ActionResult } from "@/lib/actions/types";

// The same order the lists are displayed in, so "move up" swaps with the row
// the admin actually sees above.
const listOrder = [{ order: "asc" as const }, { createdAt: "asc" as const }];

export async function createSection(
  values: SectionFormValues
): Promise<{ error: string } | { success: true; id: string }> {
  await requireAdmin();

  const parsed = sectionSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const slug = slugify(parsed.data.title);
  if (!slug) return { error: "Use at least one English letter or number in the title." };

  const existing = await prisma.section.findUnique({ where: { slug } });
  if (existing) return { error: "A section with this title already exists." };

  const last = await prisma.section.aggregate({ _max: { order: true } });
  const section = await prisma.section.create({
    data: { ...parsed.data, slug, order: (last._max.order ?? -1) + 1 },
  });

  revalidateSite();
  return { success: true, id: section.id };
}

export async function updateSection(id: string, values: SectionFormValues): Promise<ActionResult> {
  await requireAdmin();

  const parsed = sectionSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  // The slug stays as it was, so links to the section keep working.
  await prisma.section.update({ where: { id }, data: parsed.data });

  revalidateSite();
  return { success: true };
}

export async function deleteSection(id: string): Promise<ActionResult> {
  await requireAdmin();

  await prisma.section.delete({ where: { id } });

  revalidateSite();
  return { success: true };
}

export async function moveSection(id: string, direction: MoveDirection): Promise<ActionResult> {
  await requireAdmin();

  const sections = await prisma.section.findMany({ orderBy: listOrder, select: { id: true } });
  const ids = moveId(
    sections.map((section) => section.id),
    id,
    direction
  );
  await prisma.$transaction(
    ids.map((sectionId, order) =>
      prisma.section.update({ where: { id: sectionId }, data: { order } })
    )
  );

  revalidateSite();
  return { success: true };
}

// Creates the entry when `itemId` is null, otherwise updates it.
export async function saveSectionItem(
  sectionId: string,
  itemId: string | null,
  values: SectionItemFormValues
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = sectionItemSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = {
    title: parsed.data.title,
    subtitle: parsed.data.subtitle || null,
    period: parsed.data.period || null,
    body: parsed.data.body || null,
    linkUrl: parsed.data.linkUrl || null,
    imageUrl: parsed.data.imageUrl || null,
  };

  if (itemId) {
    await prisma.sectionItem.update({ where: { id: itemId }, data });
  } else {
    const last = await prisma.sectionItem.aggregate({
      where: { sectionId },
      _max: { order: true },
    });
    await prisma.sectionItem.create({
      data: { ...data, sectionId, order: (last._max.order ?? -1) + 1 },
    });
  }

  revalidateSite();
  return { success: true };
}

export async function deleteSectionItem(id: string): Promise<ActionResult> {
  await requireAdmin();

  await prisma.sectionItem.delete({ where: { id } });

  revalidateSite();
  return { success: true };
}

export async function moveSectionItem(
  sectionId: string,
  id: string,
  direction: MoveDirection
): Promise<ActionResult> {
  await requireAdmin();

  const items = await prisma.sectionItem.findMany({
    where: { sectionId },
    orderBy: listOrder,
    select: { id: true },
  });
  const ids = moveId(
    items.map((item) => item.id),
    id,
    direction
  );
  await prisma.$transaction(
    ids.map((itemId, order) =>
      prisma.sectionItem.update({ where: { id: itemId }, data: { order } })
    )
  );

  revalidateSite();
  return { success: true };
}
