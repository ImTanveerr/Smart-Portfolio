import { Sway } from "@/components/motion/sway";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteImage } from "@/components/site/shared/site-image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublishedPostBySlug, getPublishedPosts } from "@/lib/content/queries";
import { formatPublishDate } from "@/lib/date";
import { MarkdownContent } from "@/components/site/shared/markdown-content";
import { TagPills } from "@/components/site/shared/tag-pills";
import { Reveal } from "@/components/motion/reveal";

export const revalidate = 3600;

// Prerender everything that exists at build time; anything published later is
// rendered on its first visit and cached from then on.
export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      images: [post.coverImage ?? "/og"],
      publishedTime: post.publishedAt?.toISOString(),
      type: "article",
    },
  };
}

export default async function PostDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const post = await getPublishedPostBySlug(slug);

  if (!post) notFound();

  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        <span className="underline-grow">All posts</span>
      </Link>

      {post.coverImage && (
        <Reveal scale={0.97}>
          <Sway swing={0.7} tilt={6}>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border">
              <SiteImage
                src={post.coverImage}
                alt={post.title}
                fill
                priority
                sizes="(min-width: 768px) 42rem, 100vw"
                className="object-cover"
              />
            </div>
          </Sway>
        </Reveal>
      )}

      <Reveal delay={0.05} className="space-y-3">
        {post.publishedAt && (
          <time className="text-sm text-muted-foreground">
            {formatPublishDate(post.publishedAt, "long")}
          </time>
        )}
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{post.title}</h1>
      </Reveal>

      <Reveal delay={0.1}>
        <TagPills tags={post.tags} basePath="/blog" />
      </Reveal>

      <Reveal delay={0.15}>
        <MarkdownContent content={post.content} />
      </Reveal>
    </article>
  );
}
