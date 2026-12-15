/*
  Warnings:

  - A unique constraint covering the columns `[activationCodeHash]` on the table `Invitation` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "Invitation" ADD COLUMN     "activationCodeHash" TEXT;

-- AlterTable
ALTER TABLE "ResultAmendment" ADD COLUMN     "reviewNote" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedById" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_activationCodeHash_key" ON "Invitation"("activationCodeHash");

-- CreateIndex
CREATE INDEX "ResultAmendment_reviewedById_idx" ON "ResultAmendment"("reviewedById");

-- AddForeignKey
ALTER TABLE "ResultAmendment" ADD CONSTRAINT "ResultAmendment_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
