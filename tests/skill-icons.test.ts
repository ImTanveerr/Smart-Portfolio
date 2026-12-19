import assert from "node:assert/strict";
import { test } from "node:test";
import { getSkillIcon } from "@/lib/site/skill-icons";

test("finds logos by common spellings", () => {
  for (const name of ["Next.js", "nextjs", "Express.js", "Node", "Postgres", "Tailwind", "C++"]) {
    assert.ok(getSkillIcon(name), `${name} should have a logo`);
  }
});

test("near-black logos use the text color, colorful ones keep their brand color", () => {
  assert.equal(getSkillIcon("Vercel")?.color, null);
  assert.match(getSkillIcon("TypeScript")?.color ?? "", /^#[0-9A-F]{6}$/i);
});

test("returns null for a skill with no logo", () => {
  assert.equal(getSkillIcon("Some unknown skill"), null);
});
