/**
 * Attendance domain types.
 * Keep these types close to the attendance feature.
 */

export type AttendanceSessionStatusValue = "OPEN" | "CLOSED";

export type AttendanceStatusValue =
  | "UNMARKED"
  | "PRESENT"
  | "ABSENT"
  | "LATE"
  | "EXCUSED";

export type MarkableAttendanceStatus = Exclude<AttendanceStatusValue, "UNMARKED">;

export type AttendanceMethodValue =
  | "MANUAL"
  | "QR_CODE"
  | "PIN"
  | "BIOMETRIC"
  | "IMPORT";

export type AttendanceCorrectionStatusValue = "PENDING" | "APPROVED" | "REJECTED";

export interface AttendanceStudentSummary {
  id: string;
  admissionNumber: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
}

export interface AttendanceSessionListQuery {
  classId?: string;
  /** Filter for one section; omitted means all sections and sectionless sessions. */
  sectionId?: string;
  academicSessionId?: string;
  termId?: string;
  status?: AttendanceSessionStatusValue;
  fromDate?: string;
  toDate?: string;
  page: number;
  limit: number;
}

export interface AttendanceRecordListQuery {
  search?: string;
  status?: AttendanceStatusValue;
  page: number;
  limit: number;
}

export interface AttendanceCorrectionListQuery {
  status?: AttendanceCorrectionStatusValue;
  recordId?: string;
  page: number;
  limit: number;
}

export interface OpenAttendanceSessionInput {
  academicSessionId: string;
  termId?: string | null;
  classId: string;
  /** Required when sectionEnabled=true; omitted/null for sectionless schools. */
  sectionId?: string | null;
  attendanceDate: string;
}

export interface MarkAttendanceInput {
  status: MarkableAttendanceStatus;
  note?: string | null;
}

export interface BulkAttendanceItemInput {
  studentId: string;
  status: MarkableAttendanceStatus;
  note?: string | null;
}

export interface BulkMarkAttendanceInput {
  records: BulkAttendanceItemInput[];
}

export interface RequestAttendanceCorrectionInput {
  newStatus: MarkableAttendanceStatus;
  newMethod?: AttendanceMethodValue;
  newNote?: string | null;
  reason: string;
}

export interface ReviewAttendanceCorrectionInput {
  reviewNote?: string | null;
}

export interface AttendancePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AttendanceListResult<T> {
  items: T[];
  pagination: AttendancePagination;
}

export interface AttendanceSummary {
  total: number;
  unmarked: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  marked: number;
  completionPercentage: number;
}
