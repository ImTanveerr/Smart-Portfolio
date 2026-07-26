import { SKILL_CATEGORIES, SKILL_CATEGORY_LABELS, type SkillFormValues } from "@/lib/validations";

type Skill = { id: string; name: string; category: SkillFormValues["category"] };

// Columns of named rows, each with a colored underline bar - the reference
// template's "Design Skill / Development Skill" pattern, generalized to
// however many categories the admin has populated. The bars are drawn at a
// consistent full width rather than a fabricated percentage, since there's
// no real proficiency data behind them.
export function SkillsSection({ skills }: { skills: Skill[] }) {
  return (
    <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {SKILL_CATEGORIES.map((category) => {
        const items = skills.filter((skill) => skill.category === category);
        if (items.length === 0) return null;

        return (
          <div key={category} className="space-y-5">
            <div className="flex items-center gap-3">
              <h3 className="font-heading text-lg font-bold tracking-tight uppercase">
                {SKILL_CATEGORY_LABELS[category]}
              </h3>
              <span aria-hidden className="h-px flex-1 bg-border" />
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-[var(--accent-a)]" />
            </div>
            <div className="space-y-4">
              {items.map((skill) => (
                <div key={skill.id}>
                  <p className="text-sm font-bold tracking-wide uppercase">{skill.name}</p>
                  <div className="mt-2 h-[3px] w-full rounded-full bg-muted">
                    <div className="h-full w-full rounded-full bg-[var(--accent-a)]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
