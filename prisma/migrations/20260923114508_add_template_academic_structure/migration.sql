-- CreateTable
CREATE TABLE "AcademicTemplateProgram" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTemplateProgram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicTemplateClass" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "levelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTemplateClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicTemplateSection" (
    "id" TEXT NOT NULL,
    "templateClassId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTemplateSection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AcademicTemplateProgram_templateId_idx" ON "AcademicTemplateProgram"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateProgram_templateId_code_key" ON "AcademicTemplateProgram"("templateId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateProgram_templateId_sequence_key" ON "AcademicTemplateProgram"("templateId", "sequence");

-- CreateIndex
CREATE INDEX "AcademicTemplateClass_templateId_idx" ON "AcademicTemplateClass"("templateId");

-- CreateIndex
CREATE INDEX "AcademicTemplateClass_levelId_idx" ON "AcademicTemplateClass"("levelId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateClass_templateId_code_key" ON "AcademicTemplateClass"("templateId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateClass_templateId_sequence_key" ON "AcademicTemplateClass"("templateId", "sequence");

-- CreateIndex
CREATE INDEX "AcademicTemplateSection_templateClassId_idx" ON "AcademicTemplateSection"("templateClassId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateSection_templateClassId_code_key" ON "AcademicTemplateSection"("templateClassId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateSection_templateClassId_sequence_key" ON "AcademicTemplateSection"("templateClassId", "sequence");

-- AddForeignKey
ALTER TABLE "AcademicTemplateProgram" ADD CONSTRAINT "AcademicTemplateProgram_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "AcademicTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateClass" ADD CONSTRAINT "AcademicTemplateClass_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "AcademicTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateClass" ADD CONSTRAINT "AcademicTemplateClass_levelId_fkey" FOREIGN KEY ("levelId") REFERENCES "AcademicTemplateLevel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateSection" ADD CONSTRAINT "AcademicTemplateSection_templateClassId_fkey" FOREIGN KEY ("templateClassId") REFERENCES "AcademicTemplateClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;
