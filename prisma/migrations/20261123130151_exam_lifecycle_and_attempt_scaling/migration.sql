-- SchoolOS examination lifecycle migration
-- The data backfill MUST run after ExamPublicationStatus is created and
-- Exam.publicationStatus has been added. Keep this migration transactional so
-- a failed constraint/index operation rolls back the schema and data changes.

BEGIN;

-- CreateEnum
CREATE TYPE "ExamPublicationStatus" AS ENUM ('UNPUBLISHED', 'PUBLISHED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ExamPublicationAction" AS ENUM ('PUBLISHED', 'REPUBLISHED', 'WITHDRAWN', 'RETURNED_TO_DRAFT', 'REVISION_CREATED');

-- CreateEnum
CREATE TYPE "ExamPublicationPolicy" AS ENUM ('ADMIN_ONLY', 'CLASS_TEACHER_OR_ADMIN', 'USERS_WITH_PUBLISH_PERMISSION');

-- DropIndex
DROP INDEX "Exam_status_idx";

-- DropIndex
DROP INDEX "ExamAnswer_attemptId_idx";

-- DropIndex
DROP INDEX "ExamAttempt_examSubjectId_idx";

-- DropIndex
DROP INDEX "ExamAttempt_status_idx";

-- DropIndex
DROP INDEX "ExamAttempt_studentId_idx";

-- DropIndex
DROP INDEX "ExamQuestion_examSubjectId_idx";

-- DropIndex
DROP INDEX "ExamSubject_examId_idx";

-- AlterTable
ALTER TABLE "Exam"
    ADD COLUMN "publicationStatus" "ExamPublicationStatus" NOT NULL DEFAULT 'UNPUBLISHED',
    ADD COLUMN "publishedAt" TIMESTAMP(3),
    ADD COLUMN "revisionGroupId" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    ADD COLUMN "revisionNumber" INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN "revisionOfId" TEXT,
    ADD COLUMN "withdrawalReason" TEXT,
    ADD COLUMN "withdrawnAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "ExamAnswer"
    ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "ExamAttempt"
    ADD COLUMN "expiresAt" TIMESTAMP(3),
    ADD COLUMN "questionOrderIds" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "ExamSubject"
    ADD COLUMN "shuffleQuestions" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "SchoolSetting"
    ADD COLUMN "examPublicationPolicy" "ExamPublicationPolicy" NOT NULL DEFAULT 'ADMIN_ONLY';

-- -------------------------------------------------------------------------
-- DATA BACKFILL
-- IMPORTANT: This placement is intentional. Both the enum and the new
-- publicationStatus column now exist, so these updates can execute safely.
-- -------------------------------------------------------------------------

-- Preserve student visibility for legacy examinations that were already
-- scheduled, open, closed, or published before this migration.
UPDATE "Exam"
SET "publicationStatus" = 'PUBLISHED'::"ExamPublicationStatus"
WHERE "status"::text IN ('SCHEDULED', 'OPEN', 'CLOSED', 'PUBLISHED');

-- Convert the legacy PUBLISHED lifecycle value into the lifecycle state that
-- matches the examination dates. Its publication remains PUBLISHED above.
-- Existing SCHEDULED / OPEN / CLOSED values are intentionally unchanged.
UPDATE "Exam"
SET "status" = CASE
    WHEN "startDate" IS NOT NULL AND "startDate" > CURRENT_TIMESTAMP
        THEN 'SCHEDULED'::"ExamStatus"
    WHEN "endDate" IS NOT NULL AND "endDate" <= CURRENT_TIMESTAMP
        THEN 'CLOSED'::"ExamStatus"
    ELSE 'OPEN'::"ExamStatus"
END
WHERE "status"::text = 'PUBLISHED';

-- CreateTable
CREATE TABLE "ExamPublicationEvent" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "actorMembershipId" TEXT NOT NULL,
    "action" "ExamPublicationAction" NOT NULL,
    "reason" TEXT,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExamPublicationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExamPublicationEvent_schoolId_examId_createdAt_idx"
    ON "ExamPublicationEvent"("schoolId", "examId", "createdAt");

-- CreateIndex
CREATE INDEX "ExamPublicationEvent_schoolId_actorMembershipId_createdAt_idx"
    ON "ExamPublicationEvent"("schoolId", "actorMembershipId", "createdAt");

-- CreateIndex
CREATE INDEX "Exam_schoolId_status_createdAt_idx"
    ON "Exam"("schoolId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Exam_schoolId_publicationStatus_academicSessionId_classId_s_idx"
    ON "Exam"("schoolId", "publicationStatus", "academicSessionId", "classId", "sectionId");

-- CreateIndex
CREATE UNIQUE INDEX "Exam_id_schoolId_key"
    ON "Exam"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "Exam_schoolId_revisionGroupId_revisionNumber_key"
    ON "Exam"("schoolId", "revisionGroupId", "revisionNumber");

-- CreateIndex
CREATE INDEX "ExamAttempt_studentId_status_idx"
    ON "ExamAttempt"("studentId", "status");

-- CreateIndex
CREATE INDEX "ExamAttempt_status_expiresAt_idx"
    ON "ExamAttempt"("status", "expiresAt");

-- AddForeignKey
ALTER TABLE "Exam"
    ADD CONSTRAINT "Exam_revisionOfId_schoolId_fkey"
    FOREIGN KEY ("revisionOfId", "schoolId")
    REFERENCES "Exam"("id", "schoolId")
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamPublicationEvent"
    ADD CONSTRAINT "ExamPublicationEvent_schoolId_fkey"
    FOREIGN KEY ("schoolId")
    REFERENCES "School"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamPublicationEvent"
    ADD CONSTRAINT "ExamPublicationEvent_examId_schoolId_fkey"
    FOREIGN KEY ("examId", "schoolId")
    REFERENCES "Exam"("id", "schoolId")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamPublicationEvent"
    ADD CONSTRAINT "ExamPublicationEvent_actorMembershipId_schoolId_fkey"
    FOREIGN KEY ("actorMembershipId", "schoolId")
    REFERENCES "SchoolMembership"("id", "schoolId")
    ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
