import type { Metadata } from "next";
import { Download } from "lucide-react";
import { getProfile } from "@/lib/content/profile";
import { MarkdownContent } from "@/components/site/shared/markdown-content";
import { Reveal } from "@/components/motion/reveal";
import { ResumePreview } from "@/components/site/shared/resume-preview";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "Background, experience and resume.",
  alternates: { canonical: "/about" },
};

export const revalidate = 3600;

export default async function AboutPage() {
  const profile = await getProfile();

  return (
    <div className="max-w-2xl space-y-6">
      <Reveal>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">About</h1>
      </Reveal>
      <Reveal delay={0.05}>
        <MarkdownContent
          content={profile?.aboutContent || profile?.description || "More about me is coming soon."}
        />
      </Reveal>
      {profile?.resumeUrl && (
        <Reveal delay={0.1} className="flex flex-wrap gap-3">
          <ResumePreview />
          <Button nativeButton={false} render={<a href="/api/resume?download=1" />}>
            <Download />
            Download CV
          </Button>
        </Reveal>
      )}
    </div>
  );
}
