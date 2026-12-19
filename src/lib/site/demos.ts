import { assistantEnabled } from "@/lib/site/assistant";

type Demo = { href: string; title: string; description: string };

export const BOOKING_DEMO: Demo = {
  href: "/demo/double-booking",
  title: "Break a booking system",
  description:
    "Accept two bookings for the same slot at the same moment. Watch it go wrong, then see the database lock that fixes it.",
};

export const ADMIN_DEMO: Demo = {
  href: "/demo/admin",
  title: "Use my admin panel",
  description:
    "Try the to-do list and calendar behind this site. Type “standup every monday 9am” and see what happens.",
};

export const ASSISTANT_DEMO: Demo = {
  href: "/ask",
  title: "Ask about my work",
  description: "An AI assistant that answers questions from what's on this site.",
};

export const demos: Demo[] = [
  BOOKING_DEMO,
  ADMIN_DEMO,
  ...(assistantEnabled ? [ASSISTANT_DEMO] : []),
];

// Demos that belong to one project, linked from its page by project slug.
export const PROJECT_DEMOS: Record<string, Demo | undefined> = { tourguide: BOOKING_DEMO };
