/*
  Warnings:

  - A unique constraint covering the columns `[id,templateId]` on the table `AcademicTemplateClass` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id,templateId]` on the table `AcademicTemplateLevel` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id,templateId]` on the table `AcademicTemplateProgram` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id,schoolId]` on the table `Level` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id,schoolId]` on the table `Program` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- CreateTable
CREATE TABLE "AcademicTemplateProgramClass" (
    "templateId" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AcademicTemplateProgramClass_pkey" PRIMARY KEY ("programId","classId")
);

-- CreateTable
CREATE TABLE "ProgramClass" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProgramClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicTemplateProgramLevel" (
    "templateId" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AcademicTemplateProgramLevel_pkey" PRIMARY KEY ("programId","levelId")
);

-- CreateTable
CREATE TABLE "ProgramLevel" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProgramLevel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AcademicTemplateProgramClass_templateId_classId_idx" ON "AcademicTemplateProgramClass"("templateId", "classId");

-- CreateIndex
CREATE INDEX "ProgramClass_schoolId_classId_isActive_idx" ON "ProgramClass"("schoolId", "classId", "isActive");

-- CreateIndex
CREATE INDEX "ProgramClass_schoolId_programId_isActive_idx" ON "ProgramClass"("schoolId", "programId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramClass_programId_classId_key" ON "ProgramClass"("programId", "classId");

-- CreateIndex
CREATE INDEX "AcademicTemplateProgramLevel_templateId_levelId_idx" ON "AcademicTemplateProgramLevel"("templateId", "levelId");

-- CreateIndex
CREATE INDEX "ProgramLevel_schoolId_levelId_isActive_idx" ON "ProgramLevel"("schoolId", "levelId", "isActive");

-- CreateIndex
CREATE INDEX "ProgramLevel_schoolId_programId_isActive_idx" ON "ProgramLevel"("schoolId", "programId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramLevel_programId_levelId_key" ON "ProgramLevel"("programId", "levelId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateClass_id_templateId_key" ON "AcademicTemplateClass"("id", "templateId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateLevel_id_templateId_key" ON "AcademicTemplateLevel"("id", "templateId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateProgram_id_templateId_key" ON "AcademicTemplateProgram"("id", "templateId");

-- CreateIndex
CREATE UNIQUE INDEX "Level_id_schoolId_key" ON "Level"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "Program_id_schoolId_key" ON "Program"("id", "schoolId");

-- AddForeignKey
ALTER TABLE "AcademicTemplateProgramClass" ADD CONSTRAINT "AcademicTemplateProgramClass_programId_templateId_fkey" FOREIGN KEY ("programId", "templateId") REFERENCES "AcademicTemplateProgram"("id", "templateId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateProgramClass" ADD CONSTRAINT "AcademicTemplateProgramClass_classId_templateId_fkey" FOREIGN KEY ("classId", "templateId") REFERENCES "AcademicTemplateClass"("id", "templateId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramClass" ADD CONSTRAINT "ProgramClass_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramClass" ADD CONSTRAINT "ProgramClass_programId_schoolId_fkey" FOREIGN KEY ("programId", "schoolId") REFERENCES "Program"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramClass" ADD CONSTRAINT "ProgramClass_classId_schoolId_fkey" FOREIGN KEY ("classId", "schoolId") REFERENCES "AcademicClass"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateProgramLevel" ADD CONSTRAINT "AcademicTemplateProgramLevel_programId_templateId_fkey" FOREIGN KEY ("programId", "templateId") REFERENCES "AcademicTemplateProgram"("id", "templateId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateProgramLevel" ADD CONSTRAINT "AcademicTemplateProgramLevel_levelId_templateId_fkey" FOREIGN KEY ("levelId", "templateId") REFERENCES "AcademicTemplateLevel"("id", "templateId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramLevel" ADD CONSTRAINT "ProgramLevel_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramLevel" ADD CONSTRAINT "ProgramLevel_programId_schoolId_fkey" FOREIGN KEY ("programId", "schoolId") REFERENCES "Program"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramLevel" ADD CONSTRAINT "ProgramLevel_levelId_schoolId_fkey" FOREIGN KEY ("levelId", "schoolId") REFERENCES "Level"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;
