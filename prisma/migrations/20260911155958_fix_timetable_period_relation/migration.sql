/*
  Warnings:

  - You are about to drop the column `schoolId` on the `TimetablePeriod` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "TimetablePeriod" DROP CONSTRAINT "TimetablePeriod_schoolId_fkey";

-- AlterTable
ALTER TABLE "TimetablePeriod" DROP COLUMN "schoolId";
