/*
  Warnings:

  - Added the required column `programId` to the `Enrollment` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AcademicPeriodType" AS ENUM ('TERM', 'SEMESTER', 'TRIMESTER', 'QUARTER', 'CUSTOM');

-- CreateEnum
CREATE TYPE "EducationSystem" AS ENUM ('NIGERIAN', 'BRITISH', 'AMERICAN', 'OTHER');

-- AlterTable
ALTER TABLE "Enrollment" ADD COLUMN     "programId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "SchoolConfiguration" ADD COLUMN     "academicPeriodLabel" TEXT NOT NULL DEFAULT 'Term',
ADD COLUMN     "academicPeriodType" "AcademicPeriodType" NOT NULL DEFAULT 'TERM',
ADD COLUMN     "educationSystem" "EducationSystem" NOT NULL DEFAULT 'NIGERIAN',
ADD COLUMN     "levelLabel" TEXT NOT NULL DEFAULT 'Level',
ADD COLUMN     "programEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "programLabel" TEXT NOT NULL DEFAULT 'Program',
ADD COLUMN     "sectionEnabled" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "Program" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Program_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Program_schoolId_idx" ON "Program"("schoolId");

-- CreateIndex
CREATE INDEX "Program_schoolId_isActive_idx" ON "Program"("schoolId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Program_schoolId_code_key" ON "Program"("schoolId", "code");

-- CreateIndex
CREATE INDEX "Enrollment_programId_idx" ON "Enrollment"("programId");

-- AddForeignKey
ALTER TABLE "Program" ADD CONSTRAINT "Program_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
