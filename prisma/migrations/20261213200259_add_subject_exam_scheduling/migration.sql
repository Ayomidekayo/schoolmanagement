-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "ExamSubject" ADD COLUMN     "durationMinutes" INTEGER,
ADD COLUMN     "scheduledEndAt" TIMESTAMP(3),
ADD COLUMN     "scheduledStartAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "ExamSubject_scheduledStartAt_scheduledEndAt_idx" ON "ExamSubject"("scheduledStartAt", "scheduledEndAt");
