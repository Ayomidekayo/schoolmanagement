-- CreateIndex
CREATE INDEX "Enrollment_classId_academicSessionId_termId_status_isDelete_idx" ON "Enrollment"("classId", "academicSessionId", "termId", "status", "isDeleted");
