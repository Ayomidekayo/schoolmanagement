-- CreateEnum
CREATE TYPE "TermResultStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "TermResult" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT NOT NULL,
    "totalScore" DECIMAL(10,2) NOT NULL,
    "averageScore" DECIMAL(6,2) NOT NULL,
    "totalSubjects" INTEGER NOT NULL,
    "passedSubjects" INTEGER NOT NULL,
    "failedSubjects" INTEGER NOT NULL,
    "grade" TEXT NOT NULL,
    "remark" TEXT NOT NULL,
    "status" "TermResultStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TermResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TermResult_schoolId_idx" ON "TermResult"("schoolId");

-- CreateIndex
CREATE INDEX "TermResult_studentId_idx" ON "TermResult"("studentId");

-- CreateIndex
CREATE INDEX "TermResult_academicSessionId_idx" ON "TermResult"("academicSessionId");

-- CreateIndex
CREATE INDEX "TermResult_termId_idx" ON "TermResult"("termId");

-- CreateIndex
CREATE INDEX "TermResult_status_idx" ON "TermResult"("status");

-- CreateIndex
CREATE UNIQUE INDEX "TermResult_studentId_academicSessionId_termId_key" ON "TermResult"("studentId", "academicSessionId", "termId");

-- AddForeignKey
ALTER TABLE "TermResult" ADD CONSTRAINT "TermResult_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermResult" ADD CONSTRAINT "TermResult_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermResult" ADD CONSTRAINT "TermResult_academicSessionId_fkey" FOREIGN KEY ("academicSessionId") REFERENCES "AcademicSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermResult" ADD CONSTRAINT "TermResult_termId_fkey" FOREIGN KEY ("termId") REFERENCES "Term"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
