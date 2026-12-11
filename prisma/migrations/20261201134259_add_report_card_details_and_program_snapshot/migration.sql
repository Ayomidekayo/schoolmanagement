-- CreateEnum
CREATE TYPE "ReportCardDetailsStatus" AS ENUM ('DRAFT', 'FINALIZED');

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "TermResult" ADD COLUMN     "programId" TEXT;

-- CreateTable
CREATE TABLE "TermReportCardDetails" (
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "sectionId" TEXT,
    "teacherRemark" TEXT,
    "principalRemark" TEXT,
    "affectiveRatings" JSONB,
    "psychomotorRatings" JSONB,
    "nextTermBegins" TIMESTAMP(3),
    "status" "ReportCardDetailsStatus" NOT NULL DEFAULT 'DRAFT',
    "createdById" TEXT,
    "updatedById" TEXT,
    "teacherRemarkById" TEXT,
    "principalRemarkById" TEXT,
    "ratingsUpdatedById" TEXT,
    "finalizedById" TEXT,
    "finalizedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TermReportCardDetails_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TermReportCardDetails_schoolId_academicSessionId_termId_cla_idx" ON "TermReportCardDetails"("schoolId", "academicSessionId", "termId", "classId");

-- CreateIndex
CREATE INDEX "TermReportCardDetails_studentId_idx" ON "TermReportCardDetails"("studentId");

-- CreateIndex
CREATE INDEX "TermReportCardDetails_status_idx" ON "TermReportCardDetails"("status");

-- CreateIndex
CREATE UNIQUE INDEX "TermReportCardDetails_studentId_academicSessionId_termId_key" ON "TermReportCardDetails"("studentId", "academicSessionId", "termId");

-- CreateIndex
CREATE INDEX "TermResult_programId_idx" ON "TermResult"("programId");

-- AddForeignKey
ALTER TABLE "TermResult" ADD CONSTRAINT "TermResult_programId_schoolId_fkey" FOREIGN KEY ("programId", "schoolId") REFERENCES "Program"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermReportCardDetails" ADD CONSTRAINT "TermReportCardDetails_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermReportCardDetails" ADD CONSTRAINT "TermReportCardDetails_studentId_schoolId_fkey" FOREIGN KEY ("studentId", "schoolId") REFERENCES "Student"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermReportCardDetails" ADD CONSTRAINT "TermReportCardDetails_academicSessionId_schoolId_fkey" FOREIGN KEY ("academicSessionId", "schoolId") REFERENCES "AcademicSession"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermReportCardDetails" ADD CONSTRAINT "TermReportCardDetails_termId_academicSessionId_fkey" FOREIGN KEY ("termId", "academicSessionId") REFERENCES "Term"("id", "academicSessionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermReportCardDetails" ADD CONSTRAINT "TermReportCardDetails_classId_schoolId_fkey" FOREIGN KEY ("classId", "schoolId") REFERENCES "AcademicClass"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermReportCardDetails" ADD CONSTRAINT "TermReportCardDetails_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE SET NULL ON UPDATE CASCADE;
