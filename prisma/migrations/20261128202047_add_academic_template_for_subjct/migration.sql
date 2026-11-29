-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- CreateTable
CREATE TABLE "AcademicTemplateSubject" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "isCompulsory" BOOLEAN NOT NULL DEFAULT true,
    "sequence" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTemplateSubject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicTemplateClassSubject" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "programId" TEXT,
    "isCompulsory" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTemplateClassSubject_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AcademicTemplateSubject_templateId_idx" ON "AcademicTemplateSubject"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateSubject_id_templateId_key" ON "AcademicTemplateSubject"("id", "templateId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateSubject_templateId_code_key" ON "AcademicTemplateSubject"("templateId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateSubject_templateId_sequence_key" ON "AcademicTemplateSubject"("templateId", "sequence");

-- CreateIndex
CREATE INDEX "AcademicTemplateClassSubject_templateId_classId_idx" ON "AcademicTemplateClassSubject"("templateId", "classId");

-- CreateIndex
CREATE INDEX "AcademicTemplateClassSubject_templateId_subjectId_idx" ON "AcademicTemplateClassSubject"("templateId", "subjectId");

-- CreateIndex
CREATE INDEX "AcademicTemplateClassSubject_templateId_programId_idx" ON "AcademicTemplateClassSubject"("templateId", "programId");

-- AddForeignKey
ALTER TABLE "AcademicTemplateSubject" ADD CONSTRAINT "AcademicTemplateSubject_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "AcademicTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateClassSubject" ADD CONSTRAINT "AcademicTemplateClassSubject_subjectId_templateId_fkey" FOREIGN KEY ("subjectId", "templateId") REFERENCES "AcademicTemplateSubject"("id", "templateId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateClassSubject" ADD CONSTRAINT "AcademicTemplateClassSubject_classId_templateId_fkey" FOREIGN KEY ("classId", "templateId") REFERENCES "AcademicTemplateClass"("id", "templateId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateClassSubject" ADD CONSTRAINT "AcademicTemplateClassSubject_programId_templateId_fkey" FOREIGN KEY ("programId", "templateId") REFERENCES "AcademicTemplateProgram"("id", "templateId") ON DELETE CASCADE ON UPDATE CASCADE;
