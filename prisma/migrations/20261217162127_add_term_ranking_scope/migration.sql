-- CreateEnum
CREATE TYPE "TermRankingScope" AS ENUM ('CLASS', 'SECTION');

-- AlterTable
ALTER TABLE "Exam" ALTER COLUMN "revisionGroupId" SET DEFAULT gen_random_uuid()::text;

-- AlterTable
ALTER TABLE "GradingConfiguration" ADD COLUMN     "rankingScope" "TermRankingScope" NOT NULL DEFAULT 'CLASS';
