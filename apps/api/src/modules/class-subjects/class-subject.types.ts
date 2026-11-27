export interface ClassSubjectClassLevel {
  id: string;
  name: string;
  code: string;
  sequence: number;
}

export interface ClassSubjectClass {
  id: string;
  name: string;
  code: string;
  level: ClassSubjectClassLevel;
}

export interface ClassSubjectSubject {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isCompulsory: boolean;
  isActive: boolean;
}

export interface ClassSubjectTeacher {
  id: string;
  staffNumber: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  email: string | null;
  staffType: string;
  status: string;
}

export interface ClassSubjectCounts {
  assessments: number;
  examSubjects: number;
  subjectResults: number;
  timetableEntries: number;
}

export interface ClassSubject {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string | null;

  isCompulsory: boolean;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;

  class: ClassSubjectClass;
  subject: ClassSubjectSubject;
  teacher: ClassSubjectTeacher | null;

  _count?: ClassSubjectCounts;
}

export interface ClassSubjectPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ClassSubjectListResult {
  items: ClassSubject[];
  pagination: ClassSubjectPagination;
}