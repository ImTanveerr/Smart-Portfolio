import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type SkillCategory } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const skills: { name: string; category: SkillCategory }[] = [
  { name: "JavaScript", category: "LANGUAGE" },
  { name: "TypeScript", category: "LANGUAGE" },
  { name: "React", category: "FRONTEND" },
  { name: "Next.js", category: "FRONTEND" },
  { name: "Express", category: "BACKEND" },
  { name: "Prisma", category: "BACKEND" },
  { name: "MongoDB", category: "DATABASE" },
  { name: "PostgreSQL", category: "DATABASE" },
  { name: "Supabase", category: "DATABASE" },
  { name: "Docker", category: "TOOLS" },
  { name: "Git", category: "TOOLS" },
  { name: "Render", category: "OTHER" },
  { name: "Vercel", category: "OTHER" },
];

async function main() {
  for (const skill of skills) {
    await prisma.skill.upsert({
      where: { name: skill.name },
      update: { category: skill.category },
      create: skill,
    });
  }
  console.log(`Seeded ${skills.length} skills.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
