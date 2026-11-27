-- AlterTable
ALTER TABLE "AcademicTemplate" ADD COLUMN     "supportedCurriculumTypes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "supportedEducationSystems" "EducationSystem"[] DEFAULT ARRAY[]::"EducationSystem"[],
ADD COLUMN     "supportedSchoolTypes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;
