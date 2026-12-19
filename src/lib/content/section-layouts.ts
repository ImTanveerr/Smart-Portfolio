import type { SectionFormValues } from "@/lib/validations";

type Layout = SectionFormValues["layout"];

// Menus are short on space: "Education & training" becomes "Education".
export function sectionMenuLabel(title: string): string {
  return title.split(/\s+(?:&|and)\s+/i)[0];
}

// What each layout calls its fields, so the one entry form reads naturally
// whether it's holding a job, a certificate or a testimonial.
export const SECTION_LAYOUTS: Record<
  Layout,
  { label: string; hint: string; title: string; subtitle: string; period: string; body: string }
> = {
  TIMELINE: {
    label: "Timeline",
    hint: "Best for experience and education",
    title: "Role or degree",
    subtitle: "Company or school",
    period: "Period (e.g. Jan 2024 - Present)",
    body: "What you did",
  },
  CARDS: {
    label: "Cards",
    hint: "Best for certifications, achievements and services",
    title: "Title",
    subtitle: "Issuer or organisation",
    period: "Date",
    body: "Description",
  },
  QUOTES: {
    label: "Quotes",
    hint: "Best for testimonials",
    title: "Person's name",
    subtitle: "Their role and company",
    period: "Date",
    body: "What they said",
  },
};

export const SECTION_PRESETS: { title: string; layout: Layout }[] = [
  { title: "Experience", layout: "TIMELINE" },
  { title: "Education", layout: "TIMELINE" },
  { title: "Certifications", layout: "CARDS" },
  { title: "Achievements", layout: "CARDS" },
  { title: "Testimonials", layout: "QUOTES" },
];
