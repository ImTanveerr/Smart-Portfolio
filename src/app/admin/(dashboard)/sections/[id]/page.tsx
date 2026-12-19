import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/admin/shared/page-header";
import { SectionItemManager } from "@/components/admin/sections/section-item-manager";
import { SectionSettingsForm } from "@/components/admin/sections/section-settings-form";

export default async function EditSectionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const section = await prisma.section.findUnique({
    where: { id },
    include: { items: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] } },
  });
  if (!section) notFound();

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        href="/admin/sections"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        All sections
      </Link>
      <AdminPageHeader title={section.title} />
      <SectionItemManager
        sectionId={section.id}
        layout={section.layout}
        items={section.items.map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.subtitle ?? "",
          period: item.period ?? "",
          body: item.body ?? "",
          linkUrl: item.linkUrl ?? "",
          imageUrl: item.imageUrl ?? "",
        }))}
      />
      <SectionSettingsForm
        sectionId={section.id}
        initialValues={{
          title: section.title,
          layout: section.layout,
          visible: section.visible,
          showInNav: section.showInNav,
        }}
      />
    </div>
  );
}
