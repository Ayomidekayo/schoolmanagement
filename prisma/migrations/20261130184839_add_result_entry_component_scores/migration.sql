/*
  Warnings:

  - A unique constraint covering the columns `[id,academicSessionId]` on the table `Term` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "ResultScoreSource" AS ENUM ('MANUAL', 'AUTOMATIC');

-- AlterTable
ALTER TABLE "Assessment" ADD COLUMN     "gradingComponentId" TEXT;

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "ExamSubject" ADD COLUMN     "gradingComponentId" TEXT;

-- AlterTable
ALTER TABLE "SubjectResult" ADD COLUMN     "position" INTEGER;

-- CreateTable
CREATE TABLE "SubjectComponentScore" (
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT NOT NULL,
    "classSubjectId" TEXT NOT NULL,
    "gradingComponentId" TEXT NOT NULL,
    "componentName" TEXT NOT NULL,
    "score" DECIMAL(8,2) NOT NULL,
    "maximumMarks" DECIMAL(8,2) NOT NULL,
    "weight" DECIMAL(5,2) NOT NULL,
    "percentage" DECIMAL(6,2) NOT NULL,
    "contribution" DECIMAL(6,2) NOT NULL,
    "source" "ResultScoreSource" NOT NULL DEFAULT 'MANUAL',
    "enteredById" TEXT,
    "sourceReferences" JSONB,
    "syncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubjectComponentScore_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SubjectComponentScore_schoolId_academicSessionId_termId_cla_idx" ON "SubjectComponentScore"("schoolId", "academicSessionId", "termId", "classSubjectId");

-- CreateIndex
CREATE INDEX "SubjectComponentScore_studentId_idx" ON "SubjectComponentScore"("studentId");

-- CreateIndex
CREATE INDEX "SubjectComponentScore_gradingComponentId_idx" ON "SubjectComponentScore"("gradingComponentId");

-- CreateIndex
CREATE INDEX "SubjectComponentScore_enteredById_idx" ON "SubjectComponentScore"("enteredById");

-- CreateIndex
CREATE UNIQUE INDEX "SubjectComponentScore_studentId_academicSessionId_termId_cl_key" ON "SubjectComponentScore"("studentId", "academicSessionId", "termId", "classSubjectId", "gradingComponentId");

-- CreateIndex
CREATE INDEX "Assessment_gradingComponentId_idx" ON "Assessment"("gradingComponentId");

-- CreateIndex
CREATE INDEX "ExamSubject_gradingComponentId_idx" ON "ExamSubject"("gradingComponentId");

-- CreateIndex
CREATE UNIQUE INDEX "Term_id_academicSessionId_key" ON "Term"("id", "academicSessionId");

-- AddForeignKey
ALTER TABLE "ExamSubject" ADD CONSTRAINT "ExamSubject_gradingComponentId_fkey" FOREIGN KEY ("gradingComponentId") REFERENCES "GradingComponent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assessment" ADD CONSTRAINT "Assessment_gradingComponentId_fkey" FOREIGN KEY ("gradingComponentId") REFERENCES "GradingComponent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectComponentScore" ADD CONSTRAINT "SubjectComponentScore_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectComponentScore" ADD CONSTRAINT "SubjectComponentScore_studentId_schoolId_fkey" FOREIGN KEY ("studentId", "schoolId") REFERENCES "Student"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectComponentScore" ADD CONSTRAINT "SubjectComponentScore_academicSessionId_schoolId_fkey" FOREIGN KEY ("academicSessionId", "schoolId") REFERENCES "AcademicSession"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectComponentScore" ADD CONSTRAINT "SubjectComponentScore_termId_academicSessionId_fkey" FOREIGN KEY ("termId", "academicSessionId") REFERENCES "Term"("id", "academicSessionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectComponentScore" ADD CONSTRAINT "SubjectComponentScore_classSubjectId_schoolId_fkey" FOREIGN KEY ("classSubjectId", "schoolId") REFERENCES "ClassSubject"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectComponentScore" ADD CONSTRAINT "SubjectComponentScore_gradingComponentId_fkey" FOREIGN KEY ("gradingComponentId") REFERENCES "GradingComponent"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectComponentScore" ADD CONSTRAINT "SubjectComponentScore_enteredById_fkey" FOREIGN KEY ("enteredById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
