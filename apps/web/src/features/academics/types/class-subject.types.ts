export interface ClassSubjectLevel {
  id: string;
  name: string;
  code: string;
  sequence: number;
}

export interface ClassSubjectClass {
  id: string;
  name: string;
  code: string;
  sequence?: number | null;
  level: ClassSubjectLevel;
}

export interface ClassSubjectSubject {
  id: string;
  name: string;
  code: string;
  isCompulsory: boolean;
  isActive: boolean;
}

export interface ClassSubjectTeacher {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  staffNumber: string;
}

export interface ClassSubjectCounts {
  assessments: number;
  examSubjects: number;
  subjectResults: number;
  timetableEntries: number;
}

export interface ClassSubjectProgram {
  id: string;
  name: string;
  code: string;
}
export interface ClassSubject {
  id: string;
  schoolId: string;
  classId: string;
  subjectId: string;
  programId: string | null;

  teacherId: string | null;

  isDeleted: boolean;
  isCompulsory: boolean;
  isActive: boolean;

  createdAt: string;
  updatedAt: string;

  class: ClassSubjectClass;
  subject: ClassSubjectSubject;
  program: ClassSubjectProgram | null;
  teacher: ClassSubjectTeacher | null;

  currentTeacherAssignments?: CurrentSubjectTeacherAssignment[];

  _count?: ClassSubjectCounts;
}

export interface ClassSubjectPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ClassSubjectListData {
  items: ClassSubject[];
  pagination: ClassSubjectPagination;
}

export interface ClassSubjectListResponse {
  success: boolean;
  message: string;
  data: ClassSubjectListData;
}

export interface ClassSubjectResponse {
  success: boolean;
  message: string;
  data: ClassSubject;
}

export interface ClassSubjectMutationResponse {
  success: boolean;
  message: string;
  data?: ClassSubject;
}



export type ClassSubjectDepartmentScope = "ALL" | "SPECIFIC";

export interface CreateClassSubjectInput {
  classId: string;
  subjectId: string;
  programId?: string | null;
  teacherId?: string | null;
  isCompulsory?: boolean;
  isActive?: boolean;
}

// Backward-compatible name for existing imports.
export type CreateAcademicClassSubjectInput =
  CreateClassSubjectInput;

export interface UpdateClassSubjectInput {
  teacherId?: string | null;
  isCompulsory?: boolean;
  isActive?: boolean;
}

export interface ClassSubjectListQuery {
  search?: string;
  classId?: string;
  subjectId?: string;
  programId?: string;
  departmentScope?: ClassSubjectDepartmentScope;
  teacherId?: string;
  isActive?: boolean;
  isCompulsory?: boolean;
  page?: number;
  limit?: number;
}

export interface TeacherLookupItem {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  staffNumber: string;
  staffType: "TEACHER";
  status: string;
}

export interface TeacherLookupResponse {
  success: boolean;
  message: string;
  data: TeacherLookupItem[];
}




export interface CurrentSubjectTeacherAssignment {
  id: string;
  staffId: string;
  validFrom: string;
  validUntil: string | null;

  staff: {
    id: string;
    staffNumber: string;
    firstName: string;
    middleName: string | null;
    lastName: string;
    email: string | null;
    status: string;
  };

  academicSession: {
    id: string;
    name: string;
  };
}