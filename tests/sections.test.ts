import assert from "node:assert/strict";
import { test } from "node:test";
import { sectionMenuLabel } from "@/lib/content/section-layouts";
import { moveId } from "@/lib/reorder";
import { sectionItemSchema } from "@/lib/validations";

test("moveId swaps with the neighbour in the given direction", () => {
  assert.deepEqual(moveId(["a", "b", "c"], "c", "up"), ["a", "c", "b"]);
  assert.deepEqual(moveId(["a", "b", "c"], "a", "down"), ["b", "a", "c"]);
});

test("moveId ignores moves past the ends and unknown ids", () => {
  const ids = ["a", "b"];
  assert.deepEqual(moveId(ids, "a", "up"), ids);
  assert.deepEqual(moveId(ids, "b", "down"), ids);
  assert.deepEqual(moveId(ids, "x", "up"), ids);
});

test("entry links must be http or https", () => {
  const link = sectionItemSchema.shape.linkUrl;
  assert.ok(link.safeParse("https://example.com/cert").success);
  assert.ok(link.safeParse("").success);
  assert.ok(!link.safeParse("javascript:alert(1)").success);
});

test("menu labels keep only the first part of a long title", () => {
  assert.equal(sectionMenuLabel("Education & training"), "Education");
  assert.equal(sectionMenuLabel("Skills and tools"), "Skills");
  assert.equal(sectionMenuLabel("Brand work"), "Brand work");
});
