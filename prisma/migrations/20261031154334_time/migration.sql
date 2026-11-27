/*
  Warnings:

  - Added the required column `scheduleId` to the `TimetableEntry` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TimetableScheduleStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- AlterTable
ALTER TABLE "TimetableEntry" ADD COLUMN     "scheduleId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "TimetableSchedule" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT,
    "classId" TEXT NOT NULL,
    "sectionId" TEXT,
    "configurationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" "TimetableScheduleStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "publishedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TimetableSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TimetableSchedule_schoolId_academicSessionId_termId_idx" ON "TimetableSchedule"("schoolId", "academicSessionId", "termId");

-- CreateIndex
CREATE INDEX "TimetableSchedule_classId_sectionId_idx" ON "TimetableSchedule"("classId", "sectionId");

-- CreateIndex
CREATE INDEX "TimetableEntry_scheduleId_idx" ON "TimetableEntry"("scheduleId");

-- AddForeignKey
ALTER TABLE "TimetableEntry" ADD CONSTRAINT "TimetableEntry_scheduleId_fkey" FOREIGN KEY ("scheduleId") REFERENCES "TimetableSchedule"("id") ON DELETE CASCADE ON UPDATE CASCADE;
