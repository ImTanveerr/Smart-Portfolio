import { getHeadings } from "@/lib/content/case-study";

const MIN_HEADINGS = 4;

// Links to each part of a long write-up, so a busy reader can jump ahead.
export function ProjectContents({ content }: { content: string }) {
  const headings = getHeadings(content);
  if (headings.length < MIN_HEADINGS) return null;

  return (
    <nav aria-label="On this page" className="border-y border-border py-4">
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-base text-muted-foreground">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a href={`#${id}`} className="transition-colors hover:text-foreground">
              <span className="underline-grow">{text}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
