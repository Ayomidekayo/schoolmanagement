-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "SubjectResult" ADD COLUMN     "gradingConfigurationId" TEXT;

-- AlterTable
ALTER TABLE "TermResult" ADD COLUMN     "gradingConfigurationId" TEXT;

-- CreateIndex
CREATE INDEX "SubjectResult_gradingConfigurationId_idx" ON "SubjectResult"("gradingConfigurationId");

-- CreateIndex
CREATE INDEX "TermResult_gradingConfigurationId_idx" ON "TermResult"("gradingConfigurationId");

-- AddForeignKey
ALTER TABLE "SubjectResult" ADD CONSTRAINT "SubjectResult_gradingConfigurationId_fkey" FOREIGN KEY ("gradingConfigurationId") REFERENCES "GradingConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermResult" ADD CONSTRAINT "TermResult_gradingConfigurationId_fkey" FOREIGN KEY ("gradingConfigurationId") REFERENCES "GradingConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
