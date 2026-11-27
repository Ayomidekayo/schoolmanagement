export type TimetableDay = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY";
export type TimetableScope = "SCHOOL" | "CLASS" | "SECTION";
export type TimetableStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface TimetableApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface TimetableTermOption {
  id: string;
  name: string;
  sequence: number;
  isCurrent: boolean;
}

export interface TimetableSessionOption {
  id: string;
  name: string;
  isCurrent: boolean;
  terms: TimetableTermOption[];
}

export interface TimetableTeacherOption {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
}

export interface TimetableClassSubjectOption {
  id: string;
  teacherId: string | null;
  subject: { id: string; name: string; code: string };
  teacher: { id: string; firstName: string; lastName: string; status: string } | null;
}

export interface TimetableClassOption {
  id: string;
  name: string;
  code: string;
  sections: { id: string; name: string; code: string }[];
  classSubjects: TimetableClassSubjectOption[];
}

export interface TimetablePeriodOption {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  sequence: number;
}

export interface TimetableBreakOption {
  id: string;
  name: string;
  afterPeriod: number;
  durationMinutes: number;
  type: string;
}

export interface TimetableBuilderConfiguration {
  id: string;
  name: string;
  workingDays: TimetableDay[];
  periods: TimetablePeriodOption[];
  breaks: TimetableBreakOption[];
}

export interface TimetableBuilderOptions {
  academicContext: TimetableAcademicContext | null;
  sessions: TimetableSessionOption[];
  classes: TimetableClassOption[];
  teachers: TimetableTeacherOption[];
  configuration: TimetableBuilderConfiguration | null;
}

export interface OpenTimetableInput {
  scope: TimetableScope;
  classId: string | null;
  sectionId: string | null;
}
export interface TimetableAcademicContext {
  campusId: string | null;
  academicSessionId: string;
  academicSessionName: string;
  termId: string | null;
  termName: string | null;
}

export interface SaveTimetableEntryInput {
  dayOfWeek: TimetableDay;
  periodId: string;
  classSubjectId?: string | null;
  customSubjectName?: string | null;
  teacherId?: string | null;
}

export interface TimetableEntry {
  id: string;
  dayOfWeek: TimetableDay;
  periodId: string;
  classSubjectId: string | null;
  customSubjectName: string | null;
  teacherId: string | null;
  period: TimetablePeriodOption;
  classSubject: {
    id: string;
    subject: { id: string; name: string; code: string };
    teacher: { id: string; firstName: string; lastName: string } | null;
  } | null;
  teacher: TimetableTeacherOption | null;
}

export interface TimetableSchedule {
  id: string;
  schoolId: string;
  academicSessionId: string;
  termId: string | null;
  scope: TimetableScope;
  classId: string | null;
  sectionId: string | null;
  configurationId: string;
  name: string;
  version: number;
  status: TimetableStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  configuration: TimetableBuilderConfiguration;
  entries: TimetableEntry[];
}


export interface TimetableTargetInput {
  scope: TimetableScope;
  classId: string | null;
  sectionId: string | null;
}

export interface TimetableCurrentAcademicContext {
  campusId: string | null;
  academicSessionId: string;
  academicSessionName: string;
  termId: string | null;
  termName: string | null;
}

export interface TimetableScheduleSummary {
  id: string;
  name: string;
  version: number;
  status: TimetableStatus;
  scope: TimetableScope;
  classId: string | null;
  sectionId: string | null;
  publishedAt: string | null;
}

export interface CurrentTimetableResult {
  academicContext: TimetableCurrentAcademicContext;
  schedules: TimetableSchedule[];
  draftSchedule: TimetableSchedule | null;
  publishedSchedule: TimetableSchedule | null;
  conflictingSchedules: TimetableScheduleSummary[];
}

export interface TimetableProgramOption {
  id: string;
  name: string;
  code: string;
}

export interface TimetableCurrentSubjectTeacherAssignment {
  id: string;
  staffId: string;
  validFrom: string;
  validUntil: string | null;
  staff: TimetableTeacherOption;
}

// Extend the existing TimetableClassSubjectOption with these fields.
// The current Teacher fields (teacherId/teacher) should no longer be used
// to determine who teaches the subject in the active academic session.
export interface TimetableClassSubjectOptionWithProgram
  extends Omit<TimetableClassSubjectOption, "teacherId" | "teacher"> {
  programId: string | null;
  program: TimetableProgramOption | null;
  isCompulsory: boolean;
  isActive: boolean;
  currentTeacherAssignments: TimetableCurrentSubjectTeacherAssignment[];
}