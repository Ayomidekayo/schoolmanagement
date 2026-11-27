/*
  Warnings:

  - A unique constraint covering the columns `[configurationId,sequence]` on the table `TimetablePeriod` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[configurationId,name]` on the table `TimetablePeriod` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `configurationId` to the `TimetablePeriod` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TimetableMode" AS ENUM ('AUTOMATIC', 'MANUAL');

-- CreateEnum
CREATE TYPE "TimetableBreakType" AS ENUM ('BREAK', 'LUNCH', 'ASSEMBLY', 'OTHER');

-- DropIndex
DROP INDEX "TimetablePeriod_schoolId_idx";

-- DropIndex
DROP INDEX "TimetablePeriod_schoolId_name_key";

-- DropIndex
DROP INDEX "TimetablePeriod_schoolId_sequence_key";

-- AlterTable
ALTER TABLE "TimetablePeriod" ADD COLUMN     "configurationId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "TimetableConfiguration" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Default Timetable',
    "mode" "TimetableMode" NOT NULL DEFAULT 'AUTOMATIC',
    "startTime" TEXT NOT NULL,
    "periodDurationMinutes" INTEGER,
    "numberOfPeriods" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TimetableConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimetableBreak" (
    "id" TEXT NOT NULL,
    "configurationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "afterPeriod" INTEGER NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "type" "TimetableBreakType" NOT NULL DEFAULT 'BREAK',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TimetableBreak_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TimetableConfiguration_schoolId_idx" ON "TimetableConfiguration"("schoolId");

-- CreateIndex
CREATE INDEX "TimetableConfiguration_schoolId_isActive_idx" ON "TimetableConfiguration"("schoolId", "isActive");

-- CreateIndex
CREATE INDEX "TimetableBreak_configurationId_idx" ON "TimetableBreak"("configurationId");

-- CreateIndex
CREATE INDEX "TimetablePeriod_configurationId_idx" ON "TimetablePeriod"("configurationId");

-- CreateIndex
CREATE UNIQUE INDEX "TimetablePeriod_configurationId_sequence_key" ON "TimetablePeriod"("configurationId", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "TimetablePeriod_configurationId_name_key" ON "TimetablePeriod"("configurationId", "name");

-- AddForeignKey
ALTER TABLE "TimetableConfiguration" ADD CONSTRAINT "TimetableConfiguration_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimetableBreak" ADD CONSTRAINT "TimetableBreak_configurationId_fkey" FOREIGN KEY ("configurationId") REFERENCES "TimetableConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimetablePeriod" ADD CONSTRAINT "TimetablePeriod_configurationId_fkey" FOREIGN KEY ("configurationId") REFERENCES "TimetableConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
