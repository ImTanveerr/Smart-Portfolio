import { Sway } from "@/components/motion/sway";
import { CountUp } from "@/components/motion/count-up";
import { ActivityWeek, ActivityWeeks } from "@/components/site/home/activity-weeks";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/site/layout/section-heading";
import type { GithubActivity as Activity } from "@/lib/services/github-activity";
import { cn } from "@/lib/utils";

const LEVEL_CLASSES = [
  "bg-foreground/8",
  "bg-[var(--accent-b)]/35",
  "bg-[var(--accent-b)]/55",
  "bg-[var(--accent-b)]/80",
  "bg-[var(--accent-b)]",
];

const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

export function GithubActivity({ activity }: { activity: Activity }) {
  const { username, total, days, repoCount } = activity;
  const stats = [
    { value: repoCount, label: "public repositories" },
    { value: total, label: "contributions in the last 6 months" },
  ].flatMap(({ value, label }) => (value === null ? [] : [{ value, label }]));
  const weekCount = Math.ceil(days.length / 7);
  // A label above the first full week of each month.
  const months = days.flatMap((day, i) =>
    i % 7 === 0 && Number(day.date.slice(8)) <= 7
      ? [{ label: formatDate(day.date, { month: "short" }), column: i / 7 + 1 }]
      : []
  );
  const weeks = Array.from({ length: weekCount }, (_, i) => days.slice(i * 7, i * 7 + 7));
  const columns = { gridTemplateColumns: `repeat(${weekCount}, minmax(0, 1fr))` };

  return (
    <section id="github" className="scroll-mt-24 space-y-8">
      <Reveal>
        <SectionHeading
          title="GitHub"
          action={
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm text-muted-foreground transition-all hover:border-[var(--accent-a)]/40 hover:text-foreground"
            >
              <span className="underline-grow">View profile</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          }
        />
      </Reveal>

      <Reveal>
        <Sway swing={0.5} tilt={4}>
          <div className="glass space-y-5 rounded-xl p-5 sm:p-6">
            <dl className="flex flex-wrap gap-x-12 gap-y-4">
              {stats.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-heading text-4xl font-extrabold tracking-tight text-[var(--accent-a)]">
                    <CountUp value={value} />
                  </dd>
                </div>
              ))}
            </dl>
            <div
              role="img"
              aria-label={`Calendar of ${total} GitHub contributions in the last 6 months`}
              className="space-y-2"
            >
              <div
                className="grid gap-[3px] text-xs text-muted-foreground sm:gap-1.5"
                style={columns}
              >
                {months.map(({ label, column }) => (
                  <span
                    key={column}
                    className="whitespace-nowrap"
                    style={{ gridColumnStart: column }}
                  >
                    {label}
                  </span>
                ))}
              </div>
              <ActivityWeeks className="grid gap-[3px] sm:gap-1.5" style={columns}>
                {weeks.map((week) => (
                  <ActivityWeek
                    key={week[0].date}
                    className="grid content-start gap-[3px] sm:gap-1.5"
                  >
                    {week.map((day) => (
                      <span
                        key={day.date}
                        title={`${day.count} on ${formatDate(day.date, { month: "long", day: "numeric" })}`}
                        className={cn(
                          "aspect-square rounded-[3px] sm:rounded-md",
                          LEVEL_CLASSES[day.level]
                        )}
                      />
                    ))}
                  </ActivityWeek>
                ))}
              </ActivityWeeks>
            </div>
          </div>
        </Sway>
      </Reveal>
    </section>
  );
}
