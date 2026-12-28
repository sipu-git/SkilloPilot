/*
  Warnings:

  - A unique constraint covering the columns `[active_resume_id]` on the table `career_profiles` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "career_profiles" ADD COLUMN     "active_resume_id" UUID,
ADD COLUMN     "preferred_locations" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "skills" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateIndex
CREATE UNIQUE INDEX "career_profiles_active_resume_id_key" ON "career_profiles"("active_resume_id");

-- AddForeignKey
ALTER TABLE "career_profiles" ADD CONSTRAINT "career_profiles_active_resume_id_fkey" FOREIGN KEY ("active_resume_id") REFERENCES "resumes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
