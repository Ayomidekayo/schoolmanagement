/*
  Warnings:

  - A unique constraint covering the columns `[levelId,sequence]` on the table `AcademicTemplateClass` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "AcademicTemplateClass_templateId_sequence_key";

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateClass_levelId_sequence_key" ON "AcademicTemplateClass"("levelId", "sequence");
