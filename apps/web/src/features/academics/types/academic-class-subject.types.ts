export interface AcademicClassSubjectClass {
  id: string;
  name: string;
  code: string;

  level: {
    id: string;
    name: string;
    code: string;
    sequence: number;
  };
}

export interface AcademicClassSubjectSubject {
  id: string;
  name: string;
  code: string;
  isCompulsory: boolean;
}

export interface AcademicClassSubjectTeacher {
  id: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  staffNumber: string;
  staffType: string;
  status: string;
}

export interface AcademicClassSubject {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string | null;

  isCompulsory: boolean;
  isActive: boolean;
  isDeleted: boolean;

  createdAt: string;
  updatedAt: string;

  class: AcademicClassSubjectClass;
  subject: AcademicClassSubjectSubject;
  teacher: AcademicClassSubjectTeacher | null;
}

export interface AcademicClassSubjectListQuery {
  search?: string;
  classId?: string;
  subjectId?: string;
  teacherId?: string;
  isActive?: boolean;
  isCompulsory?: boolean;
  page?: number;
  limit?: number;
}

export interface AcademicClassSubjectPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AcademicClassSubjectListData {
  items: AcademicClassSubject[];
  pagination: AcademicClassSubjectPagination;
}

export interface AcademicClassSubjectListResponse {
  success: boolean;
  message: string;
  data: AcademicClassSubjectListData;
}


export interface CreateAcademicClassSubjectInput {
  classId: string;
  subjectId: string;
  programId?: string | null;
  teacherId?: string | null;
  isCompulsory?: boolean;
  isActive?: boolean;
}
export interface UpdateAcademicClassSubjectInput {
  teacherId?: string | null;
  isCompulsory?: boolean;
  isActive?: boolean;
}