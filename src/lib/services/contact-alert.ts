import type { ContactMessageFormValues } from "@/lib/validations";
import { siteUrl } from "@/lib/site/config";

// Emails the site owner about a new contact message through Resend. Optional:
// without both environment variables the message is still saved and shown in
// the admin panel. Never throws, since the message is already safely stored.
export async function sendContactAlert(message: ContactMessageFormValues): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_ALERT_EMAIL;
  if (!apiKey || !to) return;

  const details = [
    `From: ${message.name} <${message.email}>`,
    message.projectType && `Topic: ${message.projectType}`,
    message.budget && `Budget: ${message.budget}`,
  ].filter(Boolean);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        // Resend's shared sender works without a verified domain, but only
        // delivers to the address the Resend account was created with.
        from: process.env.CONTACT_ALERT_FROM || "Portfolio <onboarding@resend.dev>",
        to,
        reply_to: message.email,
        subject: `New message from ${message.name.replace(/\s+/g, " ")}`,
        text: `${details.join("\n")}\n\n${message.message}\n\n${siteUrl}/admin/messages`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok)
      console.error("Contact alert was rejected", response.status, await response.text());
  } catch (error) {
    console.error("Sending contact alert failed", error);
  }
}
