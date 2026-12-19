-- AlterTable
ALTER TABLE "Project" ADD COLUMN "impact" TEXT;

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN "showGithubActivity" BOOLEAN NOT NULL DEFAULT true;
