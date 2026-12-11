/*
  Warnings:

  - A unique constraint covering the columns `[configurationId,sequence]` on the table `GradeBand` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "GradeBand" DROP CONSTRAINT "GradeBand_configurationId_fkey";

-- DropIndex
DROP INDEX "GradeBand_configurationId_sequence_idx";

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "GradeBand" ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "GradeBand_configurationId_isDeleted_idx" ON "GradeBand"("configurationId", "isDeleted");

-- CreateIndex
CREATE UNIQUE INDEX "GradeBand_configurationId_sequence_key" ON "GradeBand"("configurationId", "sequence");

-- AddForeignKey
ALTER TABLE "GradeBand" ADD CONSTRAINT "GradeBand_configurationId_fkey" FOREIGN KEY ("configurationId") REFERENCES "GradingConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
