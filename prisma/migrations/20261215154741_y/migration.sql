-- DropIndex
DROP INDEX "ExamSubject_examId_classSubjectId_key";

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "ExamSubject" ADD COLUMN     "sectionId" TEXT;

-- CreateIndex
CREATE INDEX "ExamSubject_sectionId_idx" ON "ExamSubject"("sectionId");

-- CreateIndex
CREATE INDEX "ExamSubject_examId_classSubjectId_sectionId_isDeleted_idx" ON "ExamSubject"("examId", "classSubjectId", "sectionId", "isDeleted");

-- AddForeignKey
ALTER TABLE "ExamSubject" ADD CONSTRAINT "ExamSubject_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
