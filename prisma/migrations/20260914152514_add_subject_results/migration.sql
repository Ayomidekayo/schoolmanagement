-- CreateEnum
CREATE TYPE "SubjectResultStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "SubjectResult" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT NOT NULL,
    "classSubjectId" TEXT NOT NULL,
    "assessmentPercentage" DECIMAL(6,2) NOT NULL,
    "assessmentContribution" DECIMAL(6,2) NOT NULL,
    "examPercentage" DECIMAL(6,2) NOT NULL,
    "examContribution" DECIMAL(6,2) NOT NULL,
    "finalPercentage" DECIMAL(6,2) NOT NULL,
    "grade" TEXT NOT NULL,
    "remark" TEXT NOT NULL,
    "status" "SubjectResultStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubjectResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SubjectResult_schoolId_idx" ON "SubjectResult"("schoolId");

-- CreateIndex
CREATE INDEX "SubjectResult_studentId_idx" ON "SubjectResult"("studentId");

-- CreateIndex
CREATE INDEX "SubjectResult_academicSessionId_idx" ON "SubjectResult"("academicSessionId");

-- CreateIndex
CREATE INDEX "SubjectResult_termId_idx" ON "SubjectResult"("termId");

-- CreateIndex
CREATE INDEX "SubjectResult_classSubjectId_idx" ON "SubjectResult"("classSubjectId");

-- CreateIndex
CREATE INDEX "SubjectResult_status_idx" ON "SubjectResult"("status");

-- CreateIndex
CREATE UNIQUE INDEX "SubjectResult_studentId_academicSessionId_termId_classSubje_key" ON "SubjectResult"("studentId", "academicSessionId", "termId", "classSubjectId");

-- AddForeignKey
ALTER TABLE "SubjectResult" ADD CONSTRAINT "SubjectResult_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectResult" ADD CONSTRAINT "SubjectResult_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectResult" ADD CONSTRAINT "SubjectResult_academicSessionId_fkey" FOREIGN KEY ("academicSessionId") REFERENCES "AcademicSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectResult" ADD CONSTRAINT "SubjectResult_termId_fkey" FOREIGN KEY ("termId") REFERENCES "Term"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubjectResult" ADD CONSTRAINT "SubjectResult_classSubjectId_fkey" FOREIGN KEY ("classSubjectId") REFERENCES "ClassSubject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
