export interface StudentPortalGuardianDto {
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

export interface StudentPortalStudentDto {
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
  guardians: StudentPortalGuardianDto[];
}

export interface StudentPortalEnrollmentDto {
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
  section: { id: string; name: string; code: string } | null;
  program: { id: string; name: string; code: string } | null;
}

export interface StudentPortalAttendanceWeekDto {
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

export interface StudentPortalAttendanceRecordDto {
  id: string;
  attendanceDate: string;
  status: string;
  method: string;
  checkInTime: string | null;
}

export interface StudentPortalAttendanceOverviewDto {
  academicPeriod: {
    academicSessionId: string;
    academicSessionName: string;
    termId: string | null;
    termName: string | null;
    className: string;
    sectionName: string | null;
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
  weeklyTrend: StudentPortalAttendanceWeekDto[];
  recentRecords: StudentPortalAttendanceRecordDto[];
  calculationNote: string;
}

export interface StudentPortalAttendanceResponseDto {
  attendance: StudentPortalAttendanceOverviewDto | null;
  currentEnrollment: StudentPortalEnrollmentDto | null;
  contextRequired: boolean;
  contextMessage: string | null;
}
