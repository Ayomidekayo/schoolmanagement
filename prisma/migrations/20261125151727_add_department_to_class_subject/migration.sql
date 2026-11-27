-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- RenameIndex
ALTER INDEX "ClassSubject_classId_subjectId_allDepartments_key" RENAME TO "ClassSubject_classId_subjectId_key";

-- RenameIndex
ALTER INDEX "ClassSubject_classId_subjectId_program_key" RENAME TO "ClassSubject_classId_subjectId_programId_key";
