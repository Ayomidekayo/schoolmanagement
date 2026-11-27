import * as repository from "./attendance.repository.js";
import type {
  AttendanceCorrectionListQuery,
  AttendanceRecordListQuery,
  AttendanceSessionListQuery,
  BulkMarkAttendanceInput,
  MarkAttendanceInput,
  OpenAttendanceSessionInput,
  RequestAttendanceCorrectionInput,
  ReviewAttendanceCorrectionInput,
} from "./attendance.types.js";

function parseDateOnly(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function assertDateWithinPeriod(
  dateValue: string,
  period: { startDate: Date | null; endDate: Date | null },
  label: string,
) {
  const attendanceDate = parseDateOnly(dateValue);
  if (period.startDate) {
    const start = new Date(period.startDate);
    start.setUTCHours(0, 0, 0, 0);
    if (attendanceDate < start) {
      throw new Error(`Attendance date is before the ${label} start date`);
    }
  }
  if (period.endDate) {
    const end = new Date(period.endDate);
    end.setUTCHours(0, 0, 0, 0);
    if (attendanceDate > end) {
      throw new Error(`Attendance date is after the ${label} end date`);
    }
  }
}

/** ============================================================
 * LIST / DETAIL
 * ============================================================ */
export async function listAttendanceSessions(
  schoolId: string,
  filters: AttendanceSessionListQuery,
) {
  return repository.findManySessions(schoolId, filters);
}

export async function getAttendanceSessionById(schoolId: string, sessionId: string) {
  const session = await repository.findSessionById(schoolId, sessionId);
  if (!session) throw new Error("Attendance session not found");
  return session;
}

/** ============================================================
 * OPEN SESSION AND INITIALIZE ROSTER
 * ============================================================ */
export async function openAttendanceSession(
  schoolId: string,
  userId: string,
  input: OpenAttendanceSessionInput,
) {
  const academicSession = await repository.findAcademicSession(
    schoolId,
    input.academicSessionId,
  );
  if (!academicSession) {
    throw new Error("Academic session not found or does not belong to this school");
  }
  if (!academicSession.isActive) {
    throw new Error("Cannot open attendance under an inactive academic session");
  }
  assertDateWithinPeriod(input.attendanceDate, academicSession, "academic session");

  if (input.termId) {
    const term = await repository.findTermInSession(input.academicSessionId, input.termId);
    if (!term) {
      throw new Error("Term not found or does not belong to the selected academic session");
    }
    if (!term.isActive) throw new Error("Cannot open attendance under an inactive term");
    assertDateWithinPeriod(input.attendanceDate, term, "term");
  }

  const academicClass = await repository.findClass(schoolId, input.classId);
  if (!academicClass) throw new Error("Class not found or does not belong to this school");
  if (!academicClass.isActive) throw new Error("Cannot open attendance for an inactive class");

  const section = await repository.findSection(input.classId, input.sectionId);
  if (!section) throw new Error("Section not found or does not belong to the selected class");
  if (!section.isActive) throw new Error("Cannot open attendance for an inactive section");

  const existing = await repository.findSessionBySectionAndDate(
    schoolId,
    input.sectionId,
    input.attendanceDate,
  );
  if (existing) {
    throw new Error("An attendance session already exists for this section and date");
  }

  return repository.createSessionWithRoster(schoolId, userId, input);
}

/** ============================================================
 * ROSTER / SUMMARY
 * ============================================================ */
export async function listAttendanceRecords(
  schoolId: string,
  sessionId: string,
  filters: AttendanceRecordListQuery,
) {
  const session = await repository.findSessionById(schoolId, sessionId);
  if (!session) throw new Error("Attendance session not found");
  return repository.findManyRecords(schoolId, sessionId, filters);
}

export async function getAttendanceSummary(schoolId: string, sessionId: string) {
  const session = await repository.findSessionById(schoolId, sessionId);
  if (!session) throw new Error("Attendance session not found");
  const summary = await repository.getSummary(schoolId, sessionId);
  return { sessionId, attendanceDate: session.attendanceDate, status: session.status, ...summary };
}

/** ============================================================
 * INDIVIDUAL / BULK MARKING
 * ============================================================ */
export async function markAttendanceRecord(
  schoolId: string,
  sessionId: string,
  recordId: string,
  userId: string,
  input: MarkAttendanceInput,
) {
  return repository.markRecord(schoolId, sessionId, recordId, userId, input);
}

export async function bulkMarkAttendance(
  schoolId: string,
  sessionId: string,
  userId: string,
  input: BulkMarkAttendanceInput,
) {
  return repository.bulkMarkRecords(schoolId, sessionId, userId, input);
}

/** ============================================================
 * CLOSE SESSION
 * ============================================================ */
export async function closeAttendanceSession(schoolId: string, sessionId: string) {
  return repository.closeSession(schoolId, sessionId);
}

/** ============================================================
 * CORRECTIONS
 * ============================================================ */
export async function requestAttendanceCorrection(
  schoolId: string,
  recordId: string,
  userId: string,
  input: RequestAttendanceCorrectionInput,
) {
  const record = await repository.findAttendanceRecord(schoolId, recordId);
  if (!record) throw new Error("Attendance record not found");
  return repository.createCorrectionRequest(schoolId, recordId, userId, input);
}

export async function listAttendanceCorrections(
  schoolId: string,
  filters: AttendanceCorrectionListQuery,
) {
  return repository.findManyCorrections(schoolId, filters);
}

export async function approveAttendanceCorrection(
  schoolId: string,
  correctionId: string,
  reviewerId: string,
  input: ReviewAttendanceCorrectionInput,
) {
  return repository.approveCorrection(schoolId, correctionId, reviewerId, input);
}

export async function rejectAttendanceCorrection(
  schoolId: string,
  correctionId: string,
  reviewerId: string,
  input: ReviewAttendanceCorrectionInput,
) {
  return repository.rejectCorrection(schoolId, correctionId, reviewerId, input);
}
