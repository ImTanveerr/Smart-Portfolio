import { getInitials } from "@/lib/initials";
import { Sway } from "@/components/motion/sway";
import { DrawnLine } from "@/components/motion/drawn-line";
import { ArrowUpRight, Quote } from "lucide-react";
import type { Section, SectionItem } from "@/generated/prisma/client";
import { MarkdownContent } from "@/components/site/shared/markdown-content";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/layout/section-heading";
import { SiteImage } from "@/components/site/shared/site-image";
import { StaggerGroup, StaggerItem } from "@/components/motion/stagger";

function ItemLink({ href, label = "View" }: { href: string; label?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-mono text-sm text-[var(--accent-a)]"
    >
      <span className="underline-grow">{label}</span>
      <ArrowUpRight className="size-3.5" />
    </a>
  );
}

function Body({ children }: { children: string }) {
  return (
    <div className="text-muted-foreground [&_.prose]:text-base">
      <MarkdownContent content={children} />
    </div>
  );
}

function TimelineItem({ item }: { item: SectionItem }) {
  return (
    <div className="relative pb-10 pl-7">
      <DrawnLine direction="down" className="absolute inset-y-0 left-0 w-px" color="bg-border" />
      <span
        aria-hidden
        className="absolute top-2 -left-[4.5px] size-2.5 rounded-full bg-[var(--accent-a)]"
      />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-heading text-xl font-bold tracking-tight">{item.title}</h3>
        {item.period && <p className="font-mono text-sm text-muted-foreground">{item.period}</p>}
      </div>
      {item.subtitle && <p className="mt-1 text-[var(--accent-a)]">{item.subtitle}</p>}
      <div className="mt-3 max-w-3xl space-y-3">
        {item.body && <Body>{item.body}</Body>}
        {item.linkUrl && <ItemLink href={item.linkUrl} />}
      </div>
    </div>
  );
}

function CardItem({ item }: { item: SectionItem }) {
  return (
    <Sway className="h-full">
      <div className="glass flex h-full flex-col gap-3 overflow-hidden rounded-xl p-5">
        {item.imageUrl && (
          <div className="relative -mx-5 -mt-5 mb-2 aspect-video bg-muted">
            <SiteImage
              src={item.imageUrl}
              alt=""
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        )}
        <h3 className="font-heading text-xl font-bold tracking-tight">{item.title}</h3>
        {(item.subtitle || item.period) && (
          <p className="text-sm text-muted-foreground">
            {[item.subtitle, item.period].filter(Boolean).join(" · ")}
          </p>
        )}
        {item.body && <Body>{item.body}</Body>}
        {item.linkUrl && (
          <div className="mt-auto">
            <ItemLink href={item.linkUrl} />
          </div>
        )}
      </div>
    </Sway>
  );
}

function QuoteItem({ item }: { item: SectionItem }) {
  return (
    <Sway className="h-full">
      <figure className="glass flex h-full flex-col gap-4 rounded-xl p-6">
        <Quote aria-hidden className="size-6 text-[var(--accent-a)]" />
        {item.body && (
          <blockquote>
            <Body>{item.body}</Body>
          </blockquote>
        )}
        <figcaption className="mt-auto flex items-center gap-3">
          {item.imageUrl ? (
            <SiteImage
              src={item.imageUrl}
              alt=""
              width={44}
              height={44}
              className="size-11 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-a)]/15 font-heading font-bold text-[var(--accent-a)]"
            >
              {getInitials(item.title)}
            </span>
          )}
          <div>
            <p className="font-semibold">{item.title}</p>
            {item.subtitle && <p className="text-sm text-muted-foreground">{item.subtitle}</p>}
            {item.linkUrl && (
              <ItemLink
                href={item.linkUrl}
                label={
                  /^https:\/\/([\w-]+\.)?linkedin\.com/.test(item.linkUrl) ? "LinkedIn" : "View"
                }
              />
            )}
          </div>
        </figcaption>
      </figure>
    </Sway>
  );
}

const ITEM_BY_LAYOUT = { TIMELINE: TimelineItem, CARDS: CardItem, QUOTES: QuoteItem };

export function CustomSection({
  id,
  section,
}: {
  id: string;
  section: Section & { items: SectionItem[] };
}) {
  const Item = ITEM_BY_LAYOUT[section.layout];

  return (
    <section id={id} className="scroll-mt-24 space-y-8">
      <Reveal>
        <SectionHeading title={section.title} />
      </Reveal>
      <StaggerGroup
        className={section.layout === "TIMELINE" ? "ml-1.5" : "grid gap-5 sm:grid-cols-2"}
      >
        {section.items.map((item) => (
          <StaggerItem key={item.id}>
            <Item item={item} />
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}
