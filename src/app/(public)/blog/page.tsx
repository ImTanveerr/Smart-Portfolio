import type { Metadata } from "next";
import { Suspense } from "react";
import { Newspaper } from "lucide-react";
import { getPublishedPosts } from "@/lib/content/queries";
import { PostBrowser, PostGrid } from "@/components/site/blog/post-browser";
import { EmptyState } from "@/components/site/shared/empty-state";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Blog",
  description: "Writing on software engineering topics.",
  alternates: { canonical: "/blog" },
};

export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <div className="max-w-4xl space-y-8">
      <Reveal className="space-y-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Blog</h1>
        <p className="text-lg text-muted-foreground">Writing on software engineering topics.</p>
      </Reveal>

      {posts.length === 0 ? (
        <EmptyState icon={Newspaper} title="First post coming soon" />
      ) : (
        // The unfiltered grid is what gets prerendered; the filter needs the URL.
        <Suspense fallback={<PostGrid posts={posts} />}>
          <PostBrowser posts={posts} />
        </Suspense>
      )}
    </div>
  );
}
