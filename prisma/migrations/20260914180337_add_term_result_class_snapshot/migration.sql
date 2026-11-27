/*
  Warnings:

  - Added the required column `classId` to the `TermResult` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TermResult" ADD COLUMN     "classId" TEXT NOT NULL,
ADD COLUMN     "sectionId" TEXT;

-- CreateIndex
CREATE INDEX "TermResult_classId_idx" ON "TermResult"("classId");

-- CreateIndex
CREATE INDEX "TermResult_sectionId_idx" ON "TermResult"("sectionId");

-- AddForeignKey
ALTER TABLE "TermResult" ADD CONSTRAINT "TermResult_classId_fkey" FOREIGN KEY ("classId") REFERENCES "AcademicClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermResult" ADD CONSTRAINT "TermResult_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE SET NULL ON UPDATE CASCADE;
