-- AlterTable
ALTER TABLE "TimetableConfiguration" ADD COLUMN     "workingDays" "DayOfWeek"[] DEFAULT ARRAY['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY']::"DayOfWeek"[];

-- AlterTable
ALTER TABLE "TimetableSchedule" ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "TimetableSchedule_configurationId_idx" ON "TimetableSchedule"("configurationId");

-- AddForeignKey
ALTER TABLE "TimetableSchedule" ADD CONSTRAINT "TimetableSchedule_configurationId_fkey" FOREIGN KEY ("configurationId") REFERENCES "TimetableConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
