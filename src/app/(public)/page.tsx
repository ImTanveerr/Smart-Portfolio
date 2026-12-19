import { CountUp } from "@/components/motion/count-up";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Braces,
  Code2,
  Coffee,
  Download,
  GitBranch,
  Heart,
  Layers,
  Newspaper,
  PenLine,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { GithubActivity } from "@/components/site/home/github-activity";
import { getProfileGithubActivity } from "@/lib/content/profile";
import { getSkillIcon } from "@/lib/site/skill-icons";
import {
  customSectionId,
  getContentCounts,
  getCustomSections,
  getFeaturedProjects,
  getPublishedPosts,
} from "@/lib/content/queries";
import { siteUrl } from "@/lib/site/config";
import { siteOwner } from "@/lib/site/owner";
import { getProfile } from "@/lib/content/profile";
import { getSocialLinks } from "@/lib/site/social-links";
import { ProjectSpotlight } from "@/components/site/home/project-spotlight";
import { PostCard } from "@/components/site/blog/post-card";
import { ProfileHero } from "@/components/site/home/profile-hero";
import { PhotoFrame } from "@/components/site/home/photo-frame";
import { MarkdownContent } from "@/components/site/shared/markdown-content";
import { StackSection } from "@/components/site/home/stack-section";
import { SectionHeading } from "@/components/site/layout/section-heading";
import { CustomSection } from "@/components/site/home/custom-section";
import { SectionBand } from "@/components/site/layout/section-band";
import { Reveal } from "@/components/motion/reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/stagger";
import { ResumePreview } from "@/components/site/shared/resume-preview";
import { Button } from "@/components/ui/button";

// Purely decorative glyphs scattered behind each section - see
// decorative-icons.tsx. Themed per section just for variety, not meant as
// literal callouts.
const stackIcons = [
  { Icon: Code2, className: "top-[10%] right-[8%] size-14 rotate-6" },
  { Icon: Braces, className: "bottom-[15%] right-[20%] size-12 -rotate-6" },
];
const projectsIcons = [
  { Icon: Layers, className: "top-[8%] left-[8%] size-14 -rotate-6" },
  { Icon: GitBranch, className: "bottom-[10%] right-[10%] size-12 rotate-12" },
  { Icon: Boxes, className: "top-[45%] right-[4%] size-11 rotate-6" },
];
const blogIcons = [
  { Icon: PenLine, className: "top-[12%] right-[12%] size-12 rotate-12" },
  { Icon: Newspaper, className: "bottom-[12%] left-[10%] size-14 -rotate-6" },
];
const aboutIcons = [
  { Icon: Sparkles, className: "top-[10%] right-[15%] size-12 rotate-6" },
  { Icon: Heart, className: "bottom-[20%] right-[8%] size-11 -rotate-12" },
  { Icon: Coffee, className: "top-[50%] left-[4%] size-12 rotate-12" },
];

// Served from cache and refreshed hourly; admin edits clear it immediately
// (see revalidateSite).
export const revalidate = 3600;

export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [profile, skills] = await Promise.all([
    getProfile(),
    prisma.skill.findMany({ orderBy: { name: "asc" } }),
  ]);

  const [featuredProjects, latestPosts, counts, customSections] = await Promise.all([
    getFeaturedProjects(profile?.projectsCount ?? 3),
    getPublishedPosts(profile?.postsCount ?? 3),
    getContentCounts(),
    getCustomSections(),
  ]);

  const activity = await getProfileGithubActivity();

  const socialLinks = getSocialLinks(profile);
  const aboutCards = [
    {
      label: "Technologies",
      body: "The stack I build with.",
      value: skills.length,
    },
    {
      label: "Projects",
      body: "Each with a write-up of what I built.",
      value: counts.projects,
    },
    {
      label: "Articles written",
      body: "Notes on what I've learned along the way.",
      value: counts.posts,
    },
  ].filter((stat) => stat.value > 0);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile?.name || siteOwner.name,
    jobTitle: profile?.title || siteOwner.title,
    url: siteUrl,
    image: profile?.avatarImage || undefined,
    sameAs: socialLinks.map((link) => link.href).filter((href) => href.startsWith("http")),
    knowsAbout: skills.map((skill) => skill.name),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escaping "<" stops profile text from closing the script tag early.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProfileHero
        profile={profile}
        skills={skills}
        projectSlugs={featuredProjects.map((project) => project.slug)}
      />

      {skills.length > 0 && (
        <SectionBand tinted icons={stackIcons}>
          <section id="stack" className="scroll-mt-24 space-y-8">
            <Reveal>
              <SectionHeading title="Stack" />
            </Reveal>
            <StackSection
              skills={skills.map(({ id, name, category }) => ({
                id,
                name,
                category,
                icon: getSkillIcon(name),
              }))}
            />
          </section>
        </SectionBand>
      )}

      {featuredProjects.length > 0 && (
        <SectionBand icons={projectsIcons}>
          <section id="projects" className="scroll-mt-24 space-y-14 sm:space-y-20">
            <Reveal>
              <SectionHeading
                title="Featured projects"
                action={
                  <Link
                    href="/projects"
                    className="group inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm text-muted-foreground transition-all hover:border-[var(--accent-a)]/40 hover:text-foreground"
                  >
                    <span className="underline-grow">View all</span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                }
              />
            </Reveal>
            {featuredProjects.map((project, i) => (
              <ProjectSpotlight key={project.id} project={project} index={i + 1} />
            ))}
          </section>
        </SectionBand>
      )}

      {customSections.map((section, i) => (
        <SectionBand key={section.id} tinted={i % 2 === 0}>
          <CustomSection id={customSectionId(section.slug)} section={section} />
        </SectionBand>
      ))}

      <SectionBand tinted icons={blogIcons}>
        <section id="blog" className="scroll-mt-24 space-y-8">
          <Reveal>
            <SectionHeading
              title="Latest posts"
              action={
                latestPosts.length > 0 && (
                  <Link
                    href="/blog"
                    className="group inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm text-muted-foreground transition-all hover:border-[var(--accent-a)]/40 hover:text-foreground"
                  >
                    <span className="underline-grow">View all</span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                )
              }
            />
          </Reveal>
          {latestPosts.length > 0 ? (
            <StaggerGroup className="grid gap-5 sm:grid-cols-2">
              {latestPosts.map((post, i) => (
                <StaggerItem key={post.id}>
                  <PostCard post={post} index={i + 1} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          ) : (
            <p className="text-lg text-muted-foreground">My first article is on its way.</p>
          )}
        </section>
      </SectionBand>

      <SectionBand last={!activity} icons={aboutIcons}>
        <section id="about" className="scroll-mt-24 space-y-14">
          <Reveal>
            <SectionHeading title="About" />
          </Reveal>

          <div className="grid gap-12 md:grid-cols-[20rem_minmax(0,1fr)] md:items-start">
            <Reveal scale={0.97} className="mx-auto w-full max-w-xs space-y-5 md:mx-0">
              <div className="relative aspect-[4/5] w-full">
                <PhotoFrame profile={profile} />
              </div>

              {profile?.resumeUrl && (
                <div className="grid grid-cols-2 gap-3">
                  <ResumePreview />
                  <Button nativeButton={false} render={<a href="/api/resume?download=1" />}>
                    <Download />
                    <span className="underline-grow">Download CV</span>
                  </Button>
                </div>
              )}
              {socialLinks.length > 0 && (
                <div className="flex flex-wrap justify-center gap-3">
                  {socialLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target={link.href.startsWith("http") ? "_blank" : undefined}
                      rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      aria-label={link.label}
                      className="glass flex size-10 items-center justify-center rounded-full text-muted-foreground transition-all hover:-translate-y-0.5 hover:text-foreground"
                    >
                      <link.icon className="size-4" />
                    </a>
                  ))}
                </div>
              )}
            </Reveal>

            <Reveal delay={0.12} className="text-center md:text-left">
              <MarkdownContent
                content={
                  profile?.aboutContent || profile?.description || "More about me is coming soon."
                }
              />
            </Reveal>
          </div>

          {aboutCards.length > 0 && (
            <Reveal delay={0.1}>
              <div className="grid divide-y divide-border/60 border-y border-border/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {aboutCards.map((card) => (
                  <div
                    key={card.label}
                    className="space-y-1.5 py-6 text-center max-sm:first:pt-0 sm:px-8 sm:py-2 sm:text-left sm:first:pl-0"
                  >
                    <p className="font-heading text-4xl font-extrabold tracking-tight text-[var(--accent-a)]">
                      <CountUp value={card.value} />
                    </p>
                    <h3 className="font-heading text-sm font-bold tracking-wide uppercase">
                      {card.label}
                    </h3>
                    <p className="text-sm text-muted-foreground">{card.body}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          )}
        </section>
      </SectionBand>

      {activity && (
        <SectionBand last tinted>
          <GithubActivity activity={activity} />
        </SectionBand>
      )}
    </>
  );
}
