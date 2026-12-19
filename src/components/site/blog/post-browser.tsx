"use client";

import type { ComponentProps } from "react";
import { PostCard } from "@/components/site/blog/post-card";
import { AnimatedGrid } from "@/components/motion/animated-list";
import { TagFilter, useActiveTag } from "@/components/site/shared/tag-filter";
import { collectTags } from "@/lib/content/filter-by-tag";

type Post = ComponentProps<typeof PostCard>["post"] & { id: string };

export function PostGrid({ posts }: { posts: Post[] }) {
  return (
    <AnimatedGrid items={posts} className="grid gap-5 sm:grid-cols-2">
      {(post, i) => <PostCard post={post} index={i + 1} />}
    </AnimatedGrid>
  );
}

export function PostBrowser({ posts }: { posts: Post[] }) {
  const tags = collectTags(posts.map((post) => post.tags));
  const active = useActiveTag(tags);
  const visible = active
    ? posts.filter((post) => post.tags.some((tag) => tag.slug === active))
    : posts;

  return (
    <div className="space-y-8">
      <TagFilter tags={tags} active={active} basePath="/blog" />
      <PostGrid posts={visible} />
    </div>
  );
}
