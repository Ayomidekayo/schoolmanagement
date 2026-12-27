export type AttendanceSessionStatus = "OPEN" | "CLOSED";
export type AttendanceStatus = "UNMARKED" | "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
export type MarkableAttendanceStatus = Exclude<AttendanceStatus, "UNMARKED">;
export type AttendanceMethod = "MANUAL" | "QR_CODE" | "PIN" | "BIOMETRIC" | "IMPORT";
export type AttendanceCorrectionStatus = "PENDING" | "APPROVED" | "REJECTED";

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

export interface AttendanceStudentSummary {
  id: string;
  admissionNumber: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
}

export interface AttendanceSession {
  id: string;
  schoolId: string;
  academicSessionId: string;
  termId: string | null;
  classId: string;
  sectionId: string | null;
  attendanceDate: string;
  status: AttendanceSessionStatus;
  markedById: string | null;
  openedAt: string;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;

  academicSession: {
    id: string;
    name: string;
    isCurrent: boolean;
  };

  term: {
    id: string;
    name: string;
    sequence: number;
  } | null;

  class: {
    id: string;
    name: string;
    code: string;
  };

  section: {
    id: string;
    name: string;
    code: string;
  } | null;

  _count?: {
    records: number;
  };
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  method: AttendanceMethod;
  checkInTime: string | null;
  note: string | null;
  markedById: string | null;
  createdAt: string;
  updatedAt: string;
  student: AttendanceStudentSummary;
  markedBy: { id: string; firstName: string; lastName: string } | null;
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

export interface AttendanceCorrection {
  id: string;
  schoolId: string;
  attendanceRecordId: string;
  oldStatus: MarkableAttendanceStatus;
  newStatus: MarkableAttendanceStatus;
  oldMethod: AttendanceMethod;
  newMethod: AttendanceMethod;
  oldNote: string | null;
  newNote: string | null;
  reason: string;
  changedById: string;
  status: AttendanceCorrectionStatus;
  reviewedById: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  changedBy: { id: string; firstName: string; lastName: string };
  reviewedBy: { id: string; firstName: string; lastName: string } | null;
  attendanceRecord: {
    id: string;
    status: AttendanceStatus;
    note: string | null;
    student: AttendanceStudentSummary;
    session: {
      id: string;
      attendanceDate: string;
      status: AttendanceSessionStatus;
      class: { id: string; name: string; code: string };
      section: { id: string; name: string; code: string };
    };
  };
}

export interface AttendanceSessionListQuery {
  classId?: string;
  sectionId?: string;
  academicSessionId?: string;
  termId?: string;
  status?: AttendanceSessionStatus;
  fromDate?: string;
  toDate?: string;
  page: number;
  limit: number;
}

export interface AttendanceRecordListQuery {
  search?: string;
  status?: AttendanceStatus;
  page: number;
  limit: number;
}

export interface AttendanceCorrectionListQuery {
  status?: AttendanceCorrectionStatus;
  recordId?: string;
  page: number;
  limit: number;
}

export interface OpenAttendanceSessionInput {
  academicSessionId: string;
  termId?: string | null;
  classId: string;
  sectionId?: string | null;
  attendanceDate: string;
}

export interface MarkAttendanceInput {
  status: MarkableAttendanceStatus;
  note?: string | null;
}

export interface BulkMarkAttendanceInput {
  records: Array<{
    studentId: string;
    status: MarkableAttendanceStatus;
    note?: string | null;
  }>;
}

export interface RequestAttendanceCorrectionInput {
  newStatus: MarkableAttendanceStatus;
  newMethod?: AttendanceMethod;
  newNote?: string | null;
  reason: string;
}

export interface ReviewAttendanceCorrectionInput {
  reviewNote?: string | null;
}

export interface AcademicSessionOption {
  id: string;
  name: string;
  isCurrent?: boolean;
  isActive?: boolean;
}

export interface TermOption {
  id: string;
  name: string;
  sequence?: number;
  isActive?: boolean;
}

export interface ReferenceList<T> {
  items: T[];
  pagination?: AttendancePagination;
}
