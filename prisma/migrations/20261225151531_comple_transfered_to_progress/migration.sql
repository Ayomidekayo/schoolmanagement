-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "FeeStructure" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;
