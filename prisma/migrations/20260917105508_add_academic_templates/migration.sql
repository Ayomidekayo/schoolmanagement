/*
  Warnings:

  - You are about to drop the column `academicTemplateCode` on the `SchoolConfiguration` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "SchoolConfiguration" DROP COLUMN "academicTemplateCode",
ADD COLUMN     "academicTemplateId" TEXT;

-- AddForeignKey
ALTER TABLE "SchoolConfiguration" ADD CONSTRAINT "SchoolConfiguration_academicTemplateId_fkey" FOREIGN KEY ("academicTemplateId") REFERENCES "AcademicTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
