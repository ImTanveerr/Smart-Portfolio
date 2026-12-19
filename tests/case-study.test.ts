import assert from "node:assert/strict";
import { test } from "node:test";
import { getHeadings, getMedia, parseFlow } from "@/lib/content/case-study";

test("getHeadings lists second-level headings and skips code blocks", () => {
  const markdown =
    "# Title\n## What I'd do\ntext\n```sh\n## not a heading\n```\n### Small\n## Result ";
  assert.deepEqual(getHeadings(markdown), [
    { id: "section-what-i-d-do", text: "What I'd do" },
    { id: "section-result", text: "Result" },
  ]);
});

test("parseFlow splits each line at its first colon", () => {
  assert.deepEqual(parseFlow("API: Saves at 10:00\n\nDone\n"), [
    { who: "API", what: "Saves at 10:00" },
    { who: "", what: "Done" },
  ]);
});

test("getMedia recognises videos", () => {
  const embed = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";
  assert.equal(getMedia("https://youtu.be/dQw4w9WgXcQ?t=3").src, embed);
  assert.equal(getMedia("https://www.youtube.com/watch?v=dQw4w9WgXcQ").src, embed);
  assert.equal(getMedia("/demo.mp4").kind, "video");
  assert.equal(getMedia("/photo.png").kind, "image");
  assert.equal(getMedia("https://evil.test/https://youtu.be/dQw4w9WgXcQ").kind, "image");
});
