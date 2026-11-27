-- CreateTable
CREATE TABLE "AcademicTemplate" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicTemplateLevel" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTemplateLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AcademicTemplateTerm" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicTemplateTerm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SchoolConfiguration" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "academicTemplateCode" TEXT,
    "schoolType" TEXT,
    "curriculumType" TEXT,
    "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplate_name_key" ON "AcademicTemplate"("name");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplate_code_key" ON "AcademicTemplate"("code");

-- CreateIndex
CREATE INDEX "AcademicTemplateLevel_templateId_idx" ON "AcademicTemplateLevel"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateLevel_templateId_code_key" ON "AcademicTemplateLevel"("templateId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateLevel_templateId_sequence_key" ON "AcademicTemplateLevel"("templateId", "sequence");

-- CreateIndex
CREATE INDEX "AcademicTemplateTerm_templateId_idx" ON "AcademicTemplateTerm"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateTerm_templateId_code_key" ON "AcademicTemplateTerm"("templateId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "AcademicTemplateTerm_templateId_sequence_key" ON "AcademicTemplateTerm"("templateId", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolConfiguration_schoolId_key" ON "SchoolConfiguration"("schoolId");

-- AddForeignKey
ALTER TABLE "AcademicTemplateLevel" ADD CONSTRAINT "AcademicTemplateLevel_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "AcademicTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AcademicTemplateTerm" ADD CONSTRAINT "AcademicTemplateTerm_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "AcademicTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolConfiguration" ADD CONSTRAINT "SchoolConfiguration_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
