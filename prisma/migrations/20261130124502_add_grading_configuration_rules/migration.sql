-- CreateEnum
CREATE TYPE "ResultEntryMode" AS ENUM ('AUTOMATIC', 'MANUAL', 'HYBRID');

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "GradingComponent" ADD COLUMN     "maximumMarks" DECIMAL(7,2) NOT NULL DEFAULT 0,
ADD COLUMN     "sequence" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "GradingConfiguration" ADD COLUMN     "entryMode" "ResultEntryMode" NOT NULL DEFAULT 'HYBRID';

-- CreateTable
CREATE TABLE "GradeBand" (
    "id" TEXT NOT NULL,
    "configurationId" TEXT NOT NULL,
    "minimumScore" DECIMAL(5,2) NOT NULL,
    "maximumScore" DECIMAL(5,2) NOT NULL,
    "grade" TEXT NOT NULL,
    "remark" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GradeBand_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GradeBand_configurationId_sequence_idx" ON "GradeBand"("configurationId", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "GradeBand_configurationId_grade_key" ON "GradeBand"("configurationId", "grade");

-- AddForeignKey
ALTER TABLE "GradeBand" ADD CONSTRAINT "GradeBand_configurationId_fkey" FOREIGN KEY ("configurationId") REFERENCES "GradingConfiguration"("id") ON DELETE CASCADE ON UPDATE CASCADE;
