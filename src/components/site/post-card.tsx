import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TagPills } from "@/components/site/tag-pills";

type PostCardData = {
  slug: string;
  title: string;
  excerpt: string | null;
  publishedAt: Date | null;
  tags: { name: string; slug: string }[];
};

// A plain divider row rather than a card - see the parent's `divide-y` for
// the lines between posts, so this component owns no border/background of
// its own and stays purely typographic.
export function PostCard({ post, index }: { post: PostCardData; index?: number }) {
  return (
    <article className="group flex flex-col gap-2 py-6 first:pt-0 sm:flex-row sm:items-baseline sm:gap-8">
      {typeof index === "number" && (
        <span className="hidden shrink-0 pt-1 font-mono text-sm text-muted-foreground sm:block sm:w-8">
          {String(index).padStart(2, "0")}
        </span>
      )}
      <div className="min-w-0 flex-1 space-y-1.5">
        <h2 className="inline-flex items-center gap-1.5">
          <Link
            href={`/blog/${post.slug}`}
            className="font-heading text-2xl font-bold tracking-tight underline decoration-[var(--accent-a)] decoration-2 underline-offset-4 decoration-transparent transition-colors group-hover:decoration-[var(--accent-a)]"
          >
            {post.title}
          </Link>
          <ArrowUpRight className="size-4 -translate-x-1 text-[var(--accent-a)] opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
        </h2>
        {post.excerpt && <p className="max-w-xl text-muted-foreground">{post.excerpt}</p>}
        <TagPills tags={post.tags} basePath="/blog" />
      </div>
      {post.publishedAt && (
        <time className="shrink-0 text-sm text-muted-foreground sm:text-right">
          {post.publishedAt.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </time>
      )}
    </article>
  );
}
