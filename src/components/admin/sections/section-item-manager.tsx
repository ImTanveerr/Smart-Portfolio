"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { deleteSectionItem, moveSectionItem, saveSectionItem } from "@/lib/actions/sections";
import { SECTION_LAYOUTS } from "@/lib/content/section-layouts";
import {
  sectionItemSchema,
  type SectionFormValues,
  type SectionItemFormValues,
} from "@/lib/validations";
import { DeleteButton } from "@/components/admin/shared/delete-button";
import { ImageUploadField } from "@/components/admin/fields/image-upload-field";
import { MoveButtons } from "@/components/admin/shared/move-buttons";
import { AnimatedList } from "@/components/motion/animated-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Layout = SectionFormValues["layout"];
type Item = SectionItemFormValues & { id: string };

const EMPTY_ITEM: SectionItemFormValues = {
  title: "",
  subtitle: "",
  period: "",
  body: "",
  linkUrl: "",
  imageUrl: "",
};

export function SectionItemManager({
  sectionId,
  layout,
  items,
}: {
  sectionId: string;
  layout: Layout;
  items: Item[];
}) {
  // The id being edited, "new" for the add form, or null when none is open.
  const [openId, setOpenId] = useState<string | null>(items.length === 0 ? "new" : null);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Entries</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <AnimatedList items={items}>
          {(item, i) =>
            openId === item.id ? (
              <ItemForm
                sectionId={sectionId}
                layout={layout}
                item={item}
                onClose={() => setOpenId(null)}
              />
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border px-3 py-2">
                <MoveButtons
                  label={item.title}
                  isFirst={i === 0}
                  isLast={i === items.length - 1}
                  onMove={moveSectionItem.bind(null, sectionId, item.id)}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.title}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {[item.subtitle, item.period].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => setOpenId(item.id)}>
                  Edit
                </Button>
                <DeleteButton onDelete={deleteSectionItem.bind(null, item.id)} itemLabel="entry" />
              </div>
            )
          }
        </AnimatedList>

        {openId === "new" ? (
          <ItemForm sectionId={sectionId} layout={layout} onClose={() => setOpenId(null)} />
        ) : (
          <Button type="button" variant="outline" onClick={() => setOpenId("new")}>
            <Plus /> Add entry
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function ItemForm({
  sectionId,
  layout,
  item,
  onClose,
}: {
  sectionId: string;
  layout: Layout;
  item?: Item;
  onClose: () => void;
}) {
  const router = useRouter();
  const labels = SECTION_LAYOUTS[layout];
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SectionItemFormValues>({
    resolver: zodResolver(sectionItemSchema),
    defaultValues: item ?? EMPTY_ITEM,
  });
  const imageUrl = useWatch({ control, name: "imageUrl" });

  async function onSubmit(values: SectionItemFormValues) {
    setServerError(null);
    const result = await saveSectionItem(sectionId, item?.id ?? null, values);
    if ("error" in result) {
      setServerError(result.error);
      return;
    }
    onClose();
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-lg border border-border p-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="item-title" label={labels.title} error={errors.title?.message}>
          <Input id="item-title" {...register("title")} />
        </Field>
        <Field id="item-subtitle" label={labels.subtitle} error={errors.subtitle?.message}>
          <Input id="item-subtitle" {...register("subtitle")} />
        </Field>
        {/* Quotes don't display a date. */}
        {layout !== "QUOTES" && (
          <Field id="item-period" label={labels.period} error={errors.period?.message}>
            <Input id="item-period" {...register("period")} />
          </Field>
        )}
        <Field id="item-link" label="Link (optional)" error={errors.linkUrl?.message}>
          <Input id="item-link" placeholder="https://..." {...register("linkUrl")} />
        </Field>
      </div>
      <Field id="item-body" label={`${labels.body} (Markdown works)`} error={errors.body?.message}>
        <Textarea id="item-body" rows={5} {...register("body")} />
      </Field>
      {/* The timeline has no place for an image. */}
      {layout !== "TIMELINE" && (
        <Field
          label={layout === "QUOTES" ? "Their photo (optional)" : "Image (optional)"}
          error={errors.imageUrl?.message}
        >
          <ImageUploadField
            value={imageUrl ?? ""}
            onChange={(value) => setValue("imageUrl", value, { shouldValidate: true })}
            folder="sections"
          />
        </Field>
      )}
      {serverError && <p className="text-sm text-destructive">{serverError}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save entry"}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id?: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
