export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface StudentPortalGuardian {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string;
  relationship: string;
  isPrimary: boolean;
  isEmergency: boolean;
  receivesAlerts: boolean;
}

export interface StudentPortalStudent {
  id: string;
  admissionNumber: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  fullName: string;
  dateOfBirth: string | null;
  gender: string | null;
  email: string | null;
  accountEmail: string | null;
  phone: string | null;
  address: string | null;
  status: string;
  profilePhotoUrl: string | null;
  guardians: StudentPortalGuardian[];
}

export interface StudentPortalEnrollment {
  id: string;
  status: string;
  enrolledAt: string;
  completedAt: string | null;
  isCurrent: boolean;
  academicSession: {
    id: string;
    name: string;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
    isActive: boolean;
    campus: { id: string; name: string; isActive: boolean } | null;
  };
  term: {
    id: string;
    name: string;
    sequence: number;
    startDate: string | null;
    endDate: string | null;
    isCurrent: boolean;
    isActive: boolean;
  } | null;
  class: {
    id: string;
    name: string;
    code: string;
    level: { id: string; name: string; code: string; sequence: number };
  };
  section: { id: string; name: string; code: string };
  program: { id: string; name: string; code: string } | null;
}

export interface StudentPortalSubject {
  classSubjectId: string;
  subjectId: string;
  name: string;
  code: string;
  description: string | null;
  isCompulsory: boolean;
  teacher: {
    id: string;
    fullName: string;
    staffNumber: string;
  } | null;
}

export interface StudentPortalAcademicContext {
  academicSessionId: string;
  academicSessionName: string;
  termId: string | null;
  termName: string | null;
  campusId: string | null;
  campusIsActive: boolean | null;
}


export interface StudentPortalAttendanceWeek {
  weekStart: string;
  weekLabel: string;
  present: number;
  late: number;
  absent: number;
  excused: number;
  total: number;
  eligible: number;
  attendanceRate: number | null;
}

export interface StudentPortalAttendanceRecord {
  id: string;
  attendanceDate: string;
  status: "PRESENT" | "LATE" | "ABSENT" | "EXCUSED";
  method: string;
  checkInTime: string | null;
}

export interface StudentPortalAttendanceOverview {
  academicPeriod: {
    academicSessionId: string;
    academicSessionName: string;
    termId: string | null;
    termName: string | null;
    className: string;
    sectionName: string;
  };
  summary: {
    totalRecordedSessions: number;
    eligibleSessions: number;
    attended: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    attendanceRate: number | null;
  };
  weeklyTrend: StudentPortalAttendanceWeek[];
  recentRecords: StudentPortalAttendanceRecord[];
  calculationNote: string;
}

export interface StudentPortalAttendanceResponse {
  attendance: StudentPortalAttendanceOverview | null;
  currentEnrollment: StudentPortalEnrollment | null;
  contextRequired: boolean;
  contextMessage: string | null;
}

export interface StudentPortalDashboard {
  student: StudentPortalStudent;
  academicContext: StudentPortalAcademicContext | null;
  currentEnrollment: StudentPortalEnrollment | null;
  currentAcademicOptions: StudentPortalEnrollment[];
  subjects: StudentPortalSubject[];
  attendanceOverview: StudentPortalAttendanceOverview | null;
  summary: {
    totalEnrollments: number;
    previousEnrollments: number;
    currentSubjectCount: number | null;
  };
  contextRequired: boolean;
  contextMessage: string | null;
}

export interface StudentPortalEnrollmentList {
  items: StudentPortalEnrollment[];
  totalItems: number;
}




export type StudentTimetableDay =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY";

export interface StudentTimetableContext {
  academicSession: { id: string; name: string };
  term: { id: string; name: string } | null;
  class: {
    id: string;
    name: string;
    code: string;
    level: string;
  };
  section: { id: string; name: string; code: string };
  program: { id: string; name: string; code: string } | null;
}

export interface StudentTimetablePeriod {
  id: string;
  name: string;
  sequence: number;
  startTime: string;
  endTime: string;
}

export interface StudentTimetableBreak {
  id: string;
  name: string;
  afterPeriod: number;
  durationMinutes: number;
  type: string;
}

export interface StudentTimetableEntry {
  id: string;
  scheduleId: string;
  scope: "SCHOOL" | "CLASS" | "SECTION";
  dayOfWeek: StudentTimetableDay;
  title: string;
  subjectCode: string | null;
  activityType: "LESSON" | "ACTIVITY";
  period: StudentTimetablePeriod;
  teacher: { id: string; fullName: string } | null;
  room: { id: string; name: string } | null;
}

export interface StudentTimetableData {
  contextRequired: boolean;
  contextMessage: string | null;
  currentAcademicOptions: Array<{
    id: string;
    academicSession: string;
    term: string | null;
    class: string;
    section: string;
    campus: string | null;
  }>;
  context: StudentTimetableContext | null;
  configuration: {
    id: string;
    name: string;
    workingDays: StudentTimetableDay[];
    periods: StudentTimetablePeriod[];
    breaks: StudentTimetableBreak[];
  } | null;
  schedules: Array<{
    id: string;
    scope: "SCHOOL" | "CLASS" | "SECTION";
    name: string;
    version: number;
    publishedAt: string | null;
  }>;
  entries: StudentTimetableEntry[];
  hasPublishedTimetable: boolean;
  message: string | null;
}

export interface StudentTimetableApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

