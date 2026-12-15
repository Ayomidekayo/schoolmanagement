-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "ExamSubject" ADD COLUMN     "publicationStatus" "ExamPublicationStatus" NOT NULL DEFAULT 'UNPUBLISHED',
ADD COLUMN     "publishedAt" TIMESTAMP(3),
ADD COLUMN     "withdrawalReason" TEXT,
ADD COLUMN     "withdrawnAt" TIMESTAMP(3);
