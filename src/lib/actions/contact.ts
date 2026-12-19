"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { sendContactAlert } from "@/lib/services/contact-alert";
import { prisma } from "@/lib/prisma";
import { contactMessageSchema, type ContactMessageFormValues } from "@/lib/validations";
import type { ActionResult } from "@/lib/actions/types";

// The one public-facing mutation on the site - anyone can call this from the
// /contact form, so there's no requireAdmin() here. `website` is a honeypot
// field hidden from real visitors (see the form component); a bot that fills
// it gets a fake success instead of a validation error, so it doesn't learn
// to work around the check.
//
// Two limits guard the inbox against scripted spam the honeypot misses: one
// per sender, and one overall for senders that rotate addresses. They count
// stored rows because serverless instances share no memory.
const HOUR_MS = 60 * 60 * 1000;
const MAX_PER_SENDER_PER_HOUR = 3;
const MAX_TOTAL_PER_HOUR = 30;

export async function submitContactMessage(
  values: ContactMessageFormValues
): Promise<ActionResult> {
  const parsed = contactMessageSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (parsed.data.website) {
    return { success: true };
  }

  const since = new Date(Date.now() - HOUR_MS);
  try {
    const [fromSender, total] = await Promise.all([
      prisma.contactMessage.count({
        where: {
          email: { equals: parsed.data.email, mode: "insensitive" },
          createdAt: { gte: since },
        },
      }),
      prisma.contactMessage.count({ where: { createdAt: { gte: since } } }),
    ]);
    if (fromSender >= MAX_PER_SENDER_PER_HOUR || total >= MAX_TOTAL_PER_HOUR) {
      return { error: "Too many messages right now. Please try again in an hour." };
    }

    await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        projectType: parsed.data.projectType || null,
        budget: parsed.data.budget || null,
        message: parsed.data.message,
      },
    });
  } catch (error) {
    console.error("Saving contact message failed", error);
    return { error: "Your message couldn't be sent. Please try again shortly." };
  }

  // Runs once the visitor has their reply, so a slow email never delays them.
  after(() => sendContactAlert(parsed.data));

  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  return { success: true };
}
