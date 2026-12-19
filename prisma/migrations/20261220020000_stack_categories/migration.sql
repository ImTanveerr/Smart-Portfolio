-- Replaces the skill categories and sorts existing skills into the new ones.
ALTER TYPE "SkillCategory" RENAME TO "SkillCategory_old";

CREATE TYPE "SkillCategory" AS ENUM ('LANGUAGE', 'FRONTEND', 'BACKEND', 'DATABASE', 'TOOLS', 'OTHER');

ALTER TABLE "Skill" ALTER COLUMN "category" TYPE "SkillCategory" USING (
  CASE
    WHEN "name" IN ('JavaScript', 'TypeScript') THEN 'LANGUAGE'
    WHEN "name" IN ('MongoDB', 'PostgreSQL', 'Supabase') THEN 'DATABASE'
    WHEN "name" IN ('Render', 'Vercel') THEN 'OTHER'
    WHEN "name" = 'Git' OR "category"::text = 'DEVOPS' THEN 'TOOLS'
    ELSE "category"::text
  END::"SkillCategory"
);

DROP TYPE "SkillCategory_old";
