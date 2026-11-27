-- Add department/program applicability to existing class-subject allocations.
-- Existing rows remain programId = NULL (All Departments).

ALTER TABLE "ClassSubject"
ADD COLUMN "programId" TEXT;

-- The previous unique index prevented the same subject from being allocated
-- to more than one department within a class.
DROP INDEX IF EXISTS "ClassSubject_classId_subjectId_key";

-- Tenant-safe composite foreign key. RESTRICT avoids trying to null schoolId
-- when a Program is deleted; Programs should normally be soft-deleted.
ALTER TABLE "ClassSubject"
ADD CONSTRAINT "ClassSubject_programId_schoolId_fkey"
FOREIGN KEY ("programId", "schoolId")
REFERENCES "Program"("id", "schoolId")
ON DELETE RESTRICT
ON UPDATE CASCADE;

-- Exactly one general allocation per class/subject.
CREATE UNIQUE INDEX "ClassSubject_classId_subjectId_allDepartments_key"
ON "ClassSubject"("classId", "subjectId")
WHERE "programId" IS NULL;

-- Exactly one allocation per class/subject/department.
CREATE UNIQUE INDEX "ClassSubject_classId_subjectId_program_key"
ON "ClassSubject"("classId", "subjectId", "programId")
WHERE "programId" IS NOT NULL;

CREATE INDEX "ClassSubject_schoolId_classId_programId_isActive_idx"
ON "ClassSubject"("schoolId", "classId", "programId", "isActive");
