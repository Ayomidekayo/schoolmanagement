-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "FeeStructure" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "ResultPublicationBatch" ADD COLUMN     "approvalRequired" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "reportCardVisibility" JSONB;

-- AlterTable
ALTER TABLE "SchoolSetting" ADD COLUMN     "resultPublicationApprovalEnabled" BOOLEAN NOT NULL DEFAULT true;
