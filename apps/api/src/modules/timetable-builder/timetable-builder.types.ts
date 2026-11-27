export type TimetableScheduleScope = "SCHOOL" | "CLASS" | "SECTION";

export type TimetableDay =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY";

export type TimetableScheduleStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

/** Target information supplied by the frontend. */
export interface TimetableTargetInput {
  scope: TimetableScheduleScope;
  classId?: string | null;
  sectionId?: string | null;
}

/** Opening a timetable may optionally provide a display name. */
export interface OpenTimetableRequest extends TimetableTargetInput {
  name?: string;
}

/** Internal repository input. Academic context is always server-resolved. */
export interface OpenTimetableInput extends OpenTimetableRequest {
  academicSessionId: string;
  termId?: string | null;
}

/** Target plus server-resolved context for repository lookups. */
export interface CurrentTimetableInput extends TimetableTargetInput {
  academicSessionId: string;
  termId?: string | null;
}

export interface SaveTimetableEntryInput {
  dayOfWeek: TimetableDay;
  periodId: string;
  classSubjectId?: string | null;
  customSubjectName?: string | null;
  teacherId?: string | null;
}

export interface UpdateTimetableEntryInput {
  dayOfWeek?: TimetableDay;
  periodId?: string;
  classSubjectId?: string | null;
  customSubjectName?: string | null;
  teacherId?: string | null;
}

export interface TimetableEntryListQuery {
  dayOfWeek?: TimetableDay;
}


export interface TimetableTeacherOption {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
}

export interface TimetableProgramOption {
  id: string;
  name: string;
  code: string;
}

export interface TimetableSubjectOption {
  id: string;
  name: string;
  code: string;
}

export interface TimetableSubjectTeacherOption {
  id: string;
  staffId: string;
  validFrom: Date;
  validUntil: Date | null;
  staff: TimetableTeacherOption;
}

export interface TimetableClassSubjectOption {
  id: string;
  programId: string | null;
  isCompulsory: boolean;
  isActive: boolean;

  subject: TimetableSubjectOption;

  program: TimetableProgramOption | null;

  currentTeacherAssignments: TimetableSubjectTeacherOption[];
}




