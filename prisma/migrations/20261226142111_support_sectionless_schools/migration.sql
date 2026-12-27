-- DropForeignKey
ALTER TABLE "AttendanceSession" DROP CONSTRAINT "AttendanceSession_sectionId_fkey";

-- DropForeignKey
ALTER TABLE "Enrollment" DROP CONSTRAINT "Enrollment_sectionId_fkey";

-- AlterTable
ALTER TABLE "AttendanceSession" ALTER COLUMN "sectionId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Enrollment" ALTER COLUMN "sectionId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "FeeStructure" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AddForeignKey
ALTER TABLE "Enrollment" ADD CONSTRAINT "Enrollment_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttendanceSession" ADD CONSTRAINT "AttendanceSession_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE SET NULL ON UPDATE CASCADE;
