export type TodayAttendanceStatus = "NOT_TAKEN" | "OPEN" | "CLOSED";

export interface ClassTodayAttendanceOverview
  extends TodayAttendanceOverview {
  class: {
    id: string;
    name: string;
    code: string;
  };
}

export interface TodayAcademicPeriod {
  id: string;
  name: string;
  startDate: Date | null;
  endDate: Date | null;
}

export interface TodayAttendanceContext {
  attendanceDate: string;
  timezone: string;
  academicSession: {
    id: string;
    name: string;
    startDate: Date | null;
    endDate: Date | null;
  };
  term: TodayAcademicPeriod | null;
}

export interface TodayAttendanceCounts {
  total: number;
  unmarked: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  marked: number;
  completionPercentage: number;
}

export interface TodayAttendanceSection {
  class: {
    id: string;
    name: string;
    code: string;
  };
  section: {
    id: string;
    name: string;
    code: string;
  };
  subjects: string[];
  attendance: {
    status: TodayAttendanceStatus;
    sessionId: string | null;
    counts: TodayAttendanceCounts;
  };
}

export interface TodayAttendanceOverview extends TodayAttendanceContext {
  sections: TodayAttendanceSection[];
}

export interface OpenTodayAttendanceResult {
  created: boolean;
  attendanceDate: string;
  timezone: string;
  session: {
    id: string;
    schoolId: string;
    academicSessionId: string;
    termId: string | null;
    classId: string;
    sectionId: string | null;
    attendanceDate: Date;
    status: "OPEN" | "CLOSED";
    openedAt: Date;
    closedAt: Date | null;
    academicSession: { id: string; name: string };
    term: { id: string; name: string } | null;
    class: { id: string; name: string; code: string };
    section: { id: string; name: string; code: string } | null;
    _count: { records: number };
  };
}
