import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { deleteSection, moveSection } from "@/lib/actions/sections";
import { SECTION_LAYOUTS } from "@/lib/content/section-layouts";
import { AdminPageHeader } from "@/components/admin/shared/page-header";
import { DeleteButton } from "@/components/admin/shared/delete-button";
import { MoveButtons } from "@/components/admin/shared/move-buttons";
import { SectionCreator } from "@/components/admin/sections/section-creator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminSectionsPage() {
  const sections = await prisma.section.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { items: true } } },
  });

  return (
    <div className="max-w-4xl space-y-6">
      <AdminPageHeader
        title="Sections"
        description="Extra home page sections, shown after Featured projects in this order."
      />

      {sections.length > 0 && (
        <Card>
          <CardContent className="divide-y divide-border">
            {sections.map((section, i) => (
              <div
                key={section.id}
                className="flex flex-wrap items-center gap-2 py-3 first:pt-0 last:pb-0"
              >
                <MoveButtons
                  label={section.title}
                  isFirst={i === 0}
                  isLast={i === sections.length - 1}
                  onMove={moveSection.bind(null, section.id)}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{section.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {SECTION_LAYOUTS[section.layout].label} · {section._count.items}{" "}
                    {section._count.items === 1 ? "entry" : "entries"}
                  </p>
                </div>
                {!section.visible ? (
                  <Badge variant="secondary">Hidden</Badge>
                ) : section._count.items === 0 ? (
                  <Badge variant="secondary">Needs an entry</Badge>
                ) : (
                  <Badge>Live</Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link href={`/admin/sections/${section.id}`} />}
                >
                  Edit
                </Button>
                <DeleteButton
                  onDelete={deleteSection.bind(null, section.id)}
                  itemLabel="section and all its entries"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <SectionCreator existingTitles={sections.map((section) => section.title)} />
    </div>
  );
}
