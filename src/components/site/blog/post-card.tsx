import { Sway } from "@/components/motion/sway";
import Link from "next/link";
import { SiteImage } from "@/components/site/shared/site-image";
import { ArrowUpRight, FileText } from "lucide-react";
import { formatPublishDate } from "@/lib/date";
import { TagPills } from "@/components/site/shared/tag-pills";

type PostCardData = {
  slug: string;
  title: string;
  excerpt: string | null;
  publishedAt: Date | null;
  coverImage: string | null;
  tags: { name: string; slug: string }[];
};

// A glass "file" card - mirrors the manifest language used elsewhere on
// the site (hero terminal) instead of a plain typographic
// row. Only the title and tags stay as actual links (tags double as
// filters via /blog?tag=...), so the card itself isn't one big <a> that
// would otherwise nest links inside it.
export function PostCard({ post, index }: { post: PostCardData; index?: number }) {
  return (
    <Sway className="h-full">
      <article className="group glass flex h-full flex-col gap-3 overflow-hidden rounded-xl p-5 transition-[border-color,box-shadow] duration-300 hover:border-[var(--accent-a)]/40 hover:shadow-xl">
        {post.coverImage && (
          <Link
            href={`/blog/${post.slug}`}
            className="relative -mx-5 -mt-5 aspect-video w-[calc(100%+2.5rem)] overflow-hidden border-b border-border/60"
          >
            <SiteImage
              src={post.coverImage}
              alt={post.title}
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
        )}

        <div className="flex items-center gap-2 border-b border-border/60 pb-3 font-mono text-xs text-muted-foreground">
          <FileText className="size-3.5 shrink-0 text-[var(--accent-a)]" />
          <span className="truncate">
            {typeof index === "number" && `${String(index).padStart(2, "0")}-`}
            {post.slug}.md
          </span>
          {post.publishedAt && (
            <time className="ml-auto shrink-0">{formatPublishDate(post.publishedAt)}</time>
          )}
        </div>

        <h2>
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-start gap-1.5 font-heading text-xl font-bold tracking-tight"
          >
            <span className="underline-grow">{post.title}</span>
            <ArrowUpRight className="mt-1 size-4 shrink-0 -translate-x-1 text-[var(--accent-a)] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
          </Link>
        </h2>

        {post.excerpt && (
          <p className="line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>
        )}

        <div className="mt-auto pt-1">
          <TagPills tags={post.tags} basePath="/blog" />
        </div>
      </article>
    </Sway>
  );
}
