import assert from "node:assert/strict";
import { test } from "node:test";
import { collectTags } from "@/lib/content/filter-by-tag";
import { slugify } from "@/lib/slugify";
import { contactMessageSchema, projectSchema } from "@/lib/validations";

test("collectTags removes duplicates and sorts by name", () => {
  const react = { name: "React", slug: "react" };
  const docker = { name: "Docker", slug: "docker" };
  assert.deepEqual(collectTags([[react], [docker, react]]), [docker, react]);
});

test("slugify output satisfies the project slug rule", () => {
  const slug = slugify("  Next.js & Prisma: A Story! ");
  assert.equal(slug, "next-js-prisma-a-story");
  assert.ok(projectSchema.shape.slug.safeParse(slug).success);
});

test("a filled honeypot passes validation so the action can drop it silently", () => {
  const result = contactMessageSchema.safeParse({
    name: "Bot",
    email: "bot@example.com",
    message: "hi",
    website: "https://spam.example",
  });
  assert.ok(result.success);
});
