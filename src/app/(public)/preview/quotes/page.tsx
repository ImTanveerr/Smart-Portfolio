import { notFound } from "next/navigation";
import { CustomSection } from "@/components/site/home/custom-section";

// Sample text only. Real quotes are added in the admin panel under Sections.
const SAMPLES = [
  {
    title: "Teammate's name",
    subtitle: "Their role, project you built together",
    body: "**Sample.** What you were like to work with, and one specific problem you solved for the team.",
  },
  {
    title: "Teacher's name",
    subtitle: "Their title, school or course",
    body: "**Sample.** How you learn, and something you did beyond what the course asked for.",
  },
  {
    title: "Client's name",
    subtitle: "Their role, company",
    body: "**Sample.** What you built for them, whether it arrived on time, and what changed because of it.",
  },
];

const now = new Date(0);

export default function QuotesPreview() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <CustomSection
      id="quotes"
      section={{
        id: "sample",
        title: "What people say",
        slug: "sample",
        layout: "QUOTES",
        visible: true,
        showInNav: false,
        order: 0,
        createdAt: now,
        updatedAt: now,
        items: SAMPLES.map((sample, i) => ({
          ...sample,
          id: String(i),
          sectionId: "sample",
          period: null,
          linkUrl: "https://www.linkedin.com",
          imageUrl: null,
          order: i,
          createdAt: now,
          updatedAt: now,
        })),
      }}
    />
  );
}
