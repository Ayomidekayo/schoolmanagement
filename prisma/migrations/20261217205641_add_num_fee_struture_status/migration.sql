/*
  Warnings:

  - A unique constraint covering the columns `[schoolId,revisionGroupId,revisionNumber]` on the table `FeeStructure` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "FeeStructureStatus" ADD VALUE 'SUPERSEDED';

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "FeeStructure" ADD COLUMN     "revisionGroupId" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
ADD COLUMN     "revisionNumber" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "revisionOfId" TEXT,
ADD COLUMN     "revisionOfSchoolId" TEXT,
ADD COLUMN     "supersededAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "FeeStructure_schoolId_revisionOfId_revisionOfSchoolId_idx" ON "FeeStructure"("schoolId", "revisionOfId", "revisionOfSchoolId");

-- CreateIndex
CREATE UNIQUE INDEX "FeeStructure_schoolId_revisionGroupId_revisionNumber_key" ON "FeeStructure"("schoolId", "revisionGroupId", "revisionNumber");

-- AddForeignKey
ALTER TABLE "FeeStructure" ADD CONSTRAINT "FeeStructure_revisionOfId_revisionOfSchoolId_fkey" FOREIGN KEY ("revisionOfId", "revisionOfSchoolId") REFERENCES "FeeStructure"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;
