-- CreateEnum
CREATE TYPE "EmailVerificationPurpose" AS ENUM ('SCHOOL_REGISTRATION', 'INVITATION_ACCEPTANCE');

-- AlterTable
ALTER TABLE "EmailVerificationToken" ADD COLUMN     "purpose" "EmailVerificationPurpose" NOT NULL DEFAULT 'SCHOOL_REGISTRATION';

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailVerificationSentAt" TIMESTAMP(3);
