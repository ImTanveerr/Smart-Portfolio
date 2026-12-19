"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateSection } from "@/lib/actions/sections";
import type { SectionFormValues } from "@/lib/validations";
import { LayoutPicker } from "@/components/admin/sections/section-creator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function SectionSettingsForm({
  sectionId,
  initialValues,
}: {
  sectionId: string;
  initialValues: SectionFormValues;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [status, setStatus] = useState<{ error: string } | { success: true } | null>(null);
  const [isPending, startTransition] = useTransition();

  function change(patch: Partial<SectionFormValues>) {
    setStatus(null);
    setValues((current) => ({ ...current, ...patch }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      setStatus(await updateSection(sectionId, values));
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Section settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="max-w-sm space-y-1">
            <Label htmlFor="settings-title">Title</Label>
            <Input
              id="settings-title"
              value={values.title}
              maxLength={60}
              onChange={(event) => change({ title: event.target.value })}
            />
          </div>
          <LayoutPicker value={values.layout} onChange={(layout) => change({ layout })} />
          <div className="flex items-center gap-2">
            <Switch
              id="visible"
              checked={values.visible}
              onCheckedChange={(visible) => change({ visible })}
            />
            <Label htmlFor="visible">Show on the site</Label>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Switch
                id="showInNav"
                checked={values.showInNav}
                onCheckedChange={(showInNav) => change({ showInNav })}
              />
              <Label htmlFor="showInNav">Add a link to the top menu and the admin menu</Label>
            </div>
            <p className="text-sm text-muted-foreground">
              The menu has room for two extra sections. If more are on, the first two are used.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save settings"}
            </Button>
            {status && (
              <p
                role="status"
                className={
                  "error" in status ? "text-sm text-destructive" : "text-sm text-muted-foreground"
                }
              >
                {"error" in status ? status.error : "Saved"}
              </p>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
