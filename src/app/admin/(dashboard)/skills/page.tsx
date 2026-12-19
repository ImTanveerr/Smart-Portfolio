import { prisma } from "@/lib/prisma";
import { SkillManager } from "@/components/admin/content/skill-manager";
import { AdminPageHeader } from "@/components/admin/shared/page-header";

export default async function AdminSkillsPage() {
  const skills = await prisma.skill.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Stack" description="Shown in the Stack section on the home page." />
      <SkillManager skills={skills} />
    </div>
  );
}
