-- CreateEnum
CREATE TYPE "TimetableScheduleScope" AS ENUM ('SCHOOL', 'CLASS', 'SECTION');

-- AlterTable
ALTER TABLE "TimetableEntry" ADD COLUMN     "customSubjectName" TEXT,
ADD COLUMN     "teacherId" TEXT,
ALTER COLUMN "classSubjectId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "TimetableSchedule" ADD COLUMN     "scope" "TimetableScheduleScope" NOT NULL DEFAULT 'CLASS',
ALTER COLUMN "classId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "_StudentToTimetableSchedule" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_StudentToTimetableSchedule_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_StudentToTimetableSchedule_B_index" ON "_StudentToTimetableSchedule"("B");

-- CreateIndex
CREATE INDEX "TimetableEntry_teacherId_idx" ON "TimetableEntry"("teacherId");

-- CreateIndex
CREATE INDEX "TimetableSchedule_schoolId_scope_status_idx" ON "TimetableSchedule"("schoolId", "scope", "status");

-- AddForeignKey
ALTER TABLE "TimetableEntry" ADD CONSTRAINT "TimetableEntry_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Staff"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimetableSchedule" ADD CONSTRAINT "TimetableSchedule_classId_fkey" FOREIGN KEY ("classId") REFERENCES "AcademicClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimetableSchedule" ADD CONSTRAINT "TimetableSchedule_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_StudentToTimetableSchedule" ADD CONSTRAINT "_StudentToTimetableSchedule_A_fkey" FOREIGN KEY ("A") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_StudentToTimetableSchedule" ADD CONSTRAINT "_StudentToTimetableSchedule_B_fkey" FOREIGN KEY ("B") REFERENCES "TimetableSchedule"("id") ON DELETE CASCADE ON UPDATE CASCADE;
