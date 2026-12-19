import { ReadingProgress } from "@/components/motion/reading-progress";
import { PageTransition } from "@/components/motion/page-transition";
import type { Metadata } from "next";
import { Navbar, type NavSection } from "@/components/site/layout/navbar";
import { Footer } from "@/components/site/layout/footer";
import { AmbientBackground } from "@/components/site/layout/ambient-background";
import { getProfile, getProfileGithubActivity } from "@/lib/content/profile";
import { customSectionId, getContentCounts, getCustomSections } from "@/lib/content/queries";
import { sectionMenuLabel } from "@/lib/content/section-layouts";
import { siteOwner } from "@/lib/site/owner";

const MAX_CUSTOM_NAV_LINKS = 2;

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const name = profile?.name || siteOwner.name;
  const title = `${name} | ${profile?.title || siteOwner.title}`;
  const description = profile?.description || `Projects and writing by ${name}.`;

  return {
    title: { default: title, template: `%s | ${name}` },
    description,
    openGraph: { type: "website", siteName: name, title, description, images: ["/og"] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [profile, counts, customSections, githubActivity] = await Promise.all([
    getProfile(),
    getContentCounts(),
    getCustomSections(),
    getProfileGithubActivity(),
  ]);

  const sections: NavSection[] = [];
  if (counts.skills > 0) sections.push({ id: "stack", label: "Stack" });
  if (counts.featuredProjects > 0) sections.push({ id: "projects", label: "Projects" });
  // Capped because the menu has room for about two more links.
  for (const section of customSections.filter((s) => s.showInNav).slice(0, MAX_CUSTOM_NAV_LINKS)) {
    sections.push({ id: customSectionId(section.slug), label: sectionMenuLabel(section.title) });
  }
  sections.push({ id: "blog", label: "Blog" });
  sections.push({ id: "about", label: "About" });
  if (githubActivity) sections.push({ id: "github", label: "GitHub" });

  return (
    <div id="top" className="relative flex min-h-screen flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-background focus:px-4 focus:py-2 focus:ring-2 focus:ring-[var(--accent-a)]"
      >
        Skip to content
      </a>
      <ReadingProgress />
      <AmbientBackground />
      <Navbar name={profile?.name || siteOwner.name} sections={sections} />
      <main id="content" className="mx-auto w-full max-w-5xl flex-1 px-6 py-12 md:py-16">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer profile={profile} />
    </div>
  );
}
