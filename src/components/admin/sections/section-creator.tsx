"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createSection } from "@/lib/actions/sections";
import { SECTION_LAYOUTS, SECTION_PRESETS } from "@/lib/content/section-layouts";
import { SECTION_LAYOUT_VALUES, type SectionFormValues } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SectionCreator({ existingTitles }: { existingTitles: string[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [layout, setLayout] = useState<SectionFormValues["layout"]>("CARDS");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const presets = SECTION_PRESETS.filter((preset) => !existingTitles.includes(preset.title));

  function create(values: Pick<SectionFormValues, "title" | "layout">) {
    setError(null);
    startTransition(async () => {
      const result = await createSection({ ...values, visible: true, showInNav: false });
      if ("error" in result) {
        setError(result.error);
        return;
      }
      router.push(`/admin/sections/${result.id}`);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add a section</CardTitle>
        <CardDescription>It appears on the site once it has at least one entry.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {presets.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <Button
                key={preset.title}
                type="button"
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() => create(preset)}
              >
                <Plus /> {preset.title}
              </Button>
            ))}
          </div>
        )}

        <form
          className="space-y-4 border-t border-border pt-5"
          onSubmit={(event) => {
            event.preventDefault();
            create({ title, layout });
          }}
        >
          <div className="max-w-sm space-y-1">
            <Label htmlFor="section-title">Or name your own</Label>
            <Input
              id="section-title"
              value={title}
              maxLength={60}
              placeholder="e.g. Open source"
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <LayoutPicker value={layout} onChange={setLayout} />
          <Button type="submit" disabled={isPending || !title.trim()}>
            Create section
          </Button>
        </form>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
  );
}

export function LayoutPicker({
  value,
  onChange,
}: {
  value: SectionFormValues["layout"];
  onChange: (layout: SectionFormValues["layout"]) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Layout</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {SECTION_LAYOUT_VALUES.map((layout) => (
          <label
            key={layout}
            className="flex cursor-pointer items-start gap-2 rounded-lg border border-border p-3 text-sm has-checked:border-[var(--accent-a)]"
          >
            <input
              type="radio"
              name="layout"
              value={layout}
              checked={value === layout}
              onChange={() => onChange(layout)}
              className="mt-1 accent-[var(--accent-a)]"
            />
            <span>
              <span className="block font-medium">{SECTION_LAYOUTS[layout].label}</span>
              <span className="text-muted-foreground">{SECTION_LAYOUTS[layout].hint}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
