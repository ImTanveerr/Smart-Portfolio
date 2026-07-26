import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Download, FileText, FolderGit2, Newspaper, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getProfile } from "@/lib/profile";
import { getSocialLinks } from "@/lib/social-links";
import { ProjectSpotlight } from "@/components/site/project-spotlight";
import { PostCard } from "@/components/site/post-card";
import { EmptyState } from "@/components/site/empty-state";
import { ProfileHero } from "@/components/site/profile-hero";
import { MarkdownContent } from "@/components/site/markdown-content";
import { SkillsSection } from "@/components/site/skills-section";
import { SectionHeading } from "@/components/site/section-heading";
import { SectionBand } from "@/components/site/section-band";
import { Reveal } from "@/components/site/reveal";
import { StaggerGroup, StaggerItem } from "@/components/site/stagger";
import { Button } from "@/components/ui/button";

// Otherwise Next.js prerenders this page statically at build time (no params/
// searchParams to signal dynamic rendering), so newly published content
// wouldn't show up here until the next deploy.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, skills] = await Promise.all([
    getProfile(),
    prisma.skill.findMany({ orderBy: { name: "asc" } }),
  ]);

  const [featuredProjects, latestPosts, totalProjects, totalPosts] = await Promise.all([
    prisma.project.findMany({
      where: { featured: true },
      orderBy: { order: "asc" },
      take: profile?.projectsCount ?? 3,
      include: { techStack: true },
    }),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: profile?.postsCount ?? 3,
      include: { tags: true },
    }),
    prisma.project.count(),
    prisma.post.count({ where: { published: true } }),
  ]);

  const socialLinks = getSocialLinks(profile);
  const aboutCards = [
    {
      label: "Skills",
      body: `${skills.length} tools and technologies across frontend, backend, and DevOps.`,
      value: skills.length,
    },
    {
      label: "Projects shipped",
      body: `${totalProjects} projects built, from small experiments to full products.`,
      value: totalProjects,
    },
    {
      label: "Articles written",
      body: `${totalPosts} posts published, sharing what I've learned along the way.`,
      value: totalPosts,
    },
  ].filter((stat) => stat.value > 0);

  return (
    <div>
      <ProfileHero profile={profile} skills={skills} />

      {skills.length > 0 && (
        <SectionBand tinted>
          <section id="skills" className="scroll-mt-24 space-y-8">
            <Reveal>
              <SectionHeading title="Skills" />
            </Reveal>
            <SkillsSection skills={skills} />
          </section>
        </SectionBand>
      )}

      <SectionBand>
        <section id="projects" className="scroll-mt-24 space-y-14 sm:space-y-20">
          <Reveal>
            <SectionHeading
              title="Featured projects"
              action={
                <Link
                  href="/projects"
                  className="group inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm text-muted-foreground transition-all hover:border-[var(--accent-a)]/40 hover:text-foreground"
                >
                  View all
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>
          {featuredProjects.length === 0 ? (
            <EmptyState
              icon={FolderGit2}
              title="No featured projects yet"
              description="Mark a project as featured from the admin panel to have it show up here."
            />
          ) : (
            featuredProjects.map((project, i) => (
              <ProjectSpotlight key={project.id} project={project} index={i + 1} />
            ))
          )}
        </section>
      </SectionBand>

      <SectionBand tinted>
        <section id="blog" className="scroll-mt-24 space-y-8">
          <Reveal>
            <SectionHeading
              title="Latest posts"
              action={
                <Link
                  href="/blog"
                  className="group inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm text-muted-foreground transition-all hover:border-[var(--accent-a)]/40 hover:text-foreground"
                >
                  View all
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              }
            />
          </Reveal>
          {latestPosts.length === 0 ? (
            <EmptyState
              icon={Newspaper}
              title="No posts published yet"
              description="Publish a post from the admin panel to have it show up here."
            />
          ) : (
            <StaggerGroup className="divide-y divide-border/60">
              {latestPosts.map((post, i) => (
                <StaggerItem key={post.id}>
                  <PostCard post={post} index={i + 1} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}
        </section>
      </SectionBand>

      <SectionBand last>
        <section id="about" className="scroll-mt-24 space-y-14">
          <Reveal>
            <SectionHeading title="About" />
          </Reveal>

          <div className="grid gap-12 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-center">
            <Reveal className="mx-auto w-full max-w-xs space-y-4">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border-2 border-[var(--accent-a)]/60 bg-muted">
                <span
                  aria-hidden
                  className="absolute -top-1.5 -left-1.5 size-5 border-t-2 border-l-2 border-[var(--accent-a)]"
                />
                <span
                  aria-hidden
                  className="absolute -top-1.5 -right-1.5 size-5 border-t-2 border-r-2 border-[var(--accent-a)]"
                />
                <span
                  aria-hidden
                  className="absolute -bottom-1.5 -left-1.5 size-5 border-b-2 border-l-2 border-[var(--accent-a)]"
                />
                <span
                  aria-hidden
                  className="absolute -right-1.5 -bottom-1.5 size-5 border-r-2 border-b-2 border-[var(--accent-a)]"
                />

                {profile?.avatarImage ? (
                  <Image
                    src={profile.avatarImage}
                    alt={profile?.name ?? "Profile"}
                    fill
                    sizes="20rem"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center">
                    <User className="size-16 text-muted-foreground" strokeWidth={1.5} />
                  </div>
                )}
              </div>

              {(profile?.resumeUrl || socialLinks.length > 0) && (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {profile?.resumeUrl && (
                    <>
                      <Button
                        variant="outline"
                        nativeButton={false}
                        render={<a href="/api/resume" target="_blank" rel="noopener noreferrer" />}
                      >
                        <FileText />
                        View resume
                      </Button>
                      <Button nativeButton={false} render={<a href="/api/resume?download=1" />}>
                        <Download />
                        Download resume
                      </Button>
                    </>
                  )}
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

            <Reveal delay={0.05} className="text-center md:text-left">
              <MarkdownContent
                content={
                  profile?.aboutContent ||
                  "Add your bio from the admin panel (Profile section) to fill in this section."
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
                    className="space-y-1.5 py-6 text-center first:pt-0 sm:px-8 sm:py-2 sm:text-left sm:first:pl-0"
                  >
                    <p className="font-heading text-4xl font-extrabold tracking-tight text-[var(--accent-a)]">
                      {card.value}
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
    </div>
  );
}
