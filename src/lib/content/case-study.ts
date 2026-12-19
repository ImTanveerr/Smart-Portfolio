import { slugify } from "@/lib/slugify";

export type Heading = { id: string; text: string };
export type FlowStep = { who: string; what: string };

// Ids for "## " headings, so a page can link to its own sections.
export const headingId = (text: string) => `section-${slugify(text)}`;

// The "## " headings of a Markdown text, ignoring any inside code blocks.
export function getHeadings(markdown: string): Heading[] {
  return markdown
    .replace(/^```[\s\S]*?^```/gm, "")
    .split("\n")
    .flatMap((line) => {
      const text = /^##\s+(.+?)\s*$/.exec(line)?.[1];
      return text ? [{ id: headingId(text), text }] : [];
    });
}

// Steps of a ```flow block: one per line, written as "Who: what they do".
export function parseFlow(source: string): FlowStep[] {
  return source
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const colon = line.indexOf(":");
      if (colon === -1) return { who: "", what: line };
      return { who: line.slice(0, colon).trim(), what: line.slice(colon + 1).trim() };
    });
}

export type Media = { kind: "image" | "video" | "youtube"; src: string };

// Markdown only has a syntax for images, so a video is written the same way:
// ![caption](https://youtu.be/...) or ![caption](/demo.mp4).
export function getMedia(src: string): Media {
  const youtubeId =
    /^https:\/\/(?:www\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(
      src
    )?.[1];
  if (youtubeId) {
    return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${youtubeId}` };
  }
  return { kind: /\.(mp4|webm)(\?|$)/i.test(src) ? "video" : "image", src };
}
