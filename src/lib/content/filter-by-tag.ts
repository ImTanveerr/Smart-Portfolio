export type TagRef = { name: string; slug: string };

// Unique tags across a list, sorted by name, for rendering filter pills.
export function collectTags(tagLists: TagRef[][]): TagRef[] {
  const bySlug = new Map<string, TagRef>();
  for (const tag of tagLists.flat()) {
    if (!bySlug.has(tag.slug)) bySlug.set(tag.slug, { name: tag.name, slug: tag.slug });
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}
