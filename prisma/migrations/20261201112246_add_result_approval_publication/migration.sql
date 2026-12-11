/*
  Warnings:

  - A unique constraint covering the columns `[id,schoolId]` on the table `SubjectResult` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id,schoolId]` on the table `TermResult` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "ResultPublicationScope" AS ENUM ('SUBJECT', 'TERM');

-- CreateEnum
CREATE TYPE "ResultPublicationStatus" AS ENUM ('SUBMITTED', 'APPROVED', 'REJECTED', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "ResultPublicationAction" AS ENUM ('SUBMITTED', 'APPROVED', 'REJECTED', 'PUBLISHED');

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- CreateTable
CREATE TABLE "ResultPublicationBatch" (
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "academicSessionId" TEXT NOT NULL,
    "termId" TEXT NOT NULL,
    "scope" "ResultPublicationScope" NOT NULL,
    "classId" TEXT NOT NULL,
    "classSubjectId" TEXT,
    "gradingConfigurationId" TEXT NOT NULL,
    "status" "ResultPublicationStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submittedById" TEXT NOT NULL,
    "reviewedById" TEXT,
    "publishedById" TEXT,
    "submissionNote" TEXT,
    "reviewNote" TEXT,
    "publicationNote" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResultPublicationBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResultPublicationBatchItem" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "subjectResultId" TEXT,
    "termResultId" TEXT,
    "snapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResultPublicationBatchItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResultPublicationEvent" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "action" "ResultPublicationAction" NOT NULL,
    "note" TEXT,
    "details" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResultPublicationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ResultPublicationBatch_schoolId_academicSessionId_termId_st_idx" ON "ResultPublicationBatch"("schoolId", "academicSessionId", "termId", "status");

-- CreateIndex
CREATE INDEX "ResultPublicationBatch_schoolId_classId_termId_scope_idx" ON "ResultPublicationBatch"("schoolId", "classId", "termId", "scope");

-- CreateIndex
CREATE INDEX "ResultPublicationBatch_classSubjectId_idx" ON "ResultPublicationBatch"("classSubjectId");

-- CreateIndex
CREATE INDEX "ResultPublicationBatch_gradingConfigurationId_idx" ON "ResultPublicationBatch"("gradingConfigurationId");

-- CreateIndex
CREATE INDEX "ResultPublicationBatch_submittedById_idx" ON "ResultPublicationBatch"("submittedById");

-- CreateIndex
CREATE INDEX "ResultPublicationBatch_reviewedById_idx" ON "ResultPublicationBatch"("reviewedById");

-- CreateIndex
CREATE INDEX "ResultPublicationBatch_publishedById_idx" ON "ResultPublicationBatch"("publishedById");

-- CreateIndex
CREATE UNIQUE INDEX "ResultPublicationBatch_id_schoolId_key" ON "ResultPublicationBatch"("id", "schoolId");

-- CreateIndex
CREATE INDEX "ResultPublicationBatchItem_batchId_schoolId_idx" ON "ResultPublicationBatchItem"("batchId", "schoolId");

-- CreateIndex
CREATE INDEX "ResultPublicationBatchItem_subjectResultId_schoolId_idx" ON "ResultPublicationBatchItem"("subjectResultId", "schoolId");

-- CreateIndex
CREATE INDEX "ResultPublicationBatchItem_termResultId_schoolId_idx" ON "ResultPublicationBatchItem"("termResultId", "schoolId");

-- CreateIndex
CREATE INDEX "ResultPublicationEvent_schoolId_batchId_createdAt_idx" ON "ResultPublicationEvent"("schoolId", "batchId", "createdAt");

-- CreateIndex
CREATE INDEX "ResultPublicationEvent_actorUserId_createdAt_idx" ON "ResultPublicationEvent"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "ResultPublicationEvent_action_createdAt_idx" ON "ResultPublicationEvent"("action", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "SubjectResult_id_schoolId_key" ON "SubjectResult"("id", "schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "TermResult_id_schoolId_key" ON "TermResult"("id", "schoolId");

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_academicSessionId_fkey" FOREIGN KEY ("academicSessionId") REFERENCES "AcademicSession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_termId_fkey" FOREIGN KEY ("termId") REFERENCES "Term"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_classId_fkey" FOREIGN KEY ("classId") REFERENCES "AcademicClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_classSubjectId_fkey" FOREIGN KEY ("classSubjectId") REFERENCES "ClassSubject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_gradingConfigurationId_fkey" FOREIGN KEY ("gradingConfigurationId") REFERENCES "GradingConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatch" ADD CONSTRAINT "ResultPublicationBatch_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatchItem" ADD CONSTRAINT "ResultPublicationBatchItem_batchId_schoolId_fkey" FOREIGN KEY ("batchId", "schoolId") REFERENCES "ResultPublicationBatch"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatchItem" ADD CONSTRAINT "ResultPublicationBatchItem_subjectResultId_schoolId_fkey" FOREIGN KEY ("subjectResultId", "schoolId") REFERENCES "SubjectResult"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationBatchItem" ADD CONSTRAINT "ResultPublicationBatchItem_termResultId_schoolId_fkey" FOREIGN KEY ("termResultId", "schoolId") REFERENCES "TermResult"("id", "schoolId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationEvent" ADD CONSTRAINT "ResultPublicationEvent_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationEvent" ADD CONSTRAINT "ResultPublicationEvent_batchId_schoolId_fkey" FOREIGN KEY ("batchId", "schoolId") REFERENCES "ResultPublicationBatch"("id", "schoolId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResultPublicationEvent" ADD CONSTRAINT "ResultPublicationEvent_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
