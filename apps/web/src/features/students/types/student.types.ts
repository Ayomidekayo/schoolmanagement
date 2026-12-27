export type StudentStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "GRADUATED"
  | "TRANSFERRED"
  | "WITHDRAWN";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface AcademicSession {
  id: string;
  name: string;
}

export interface Term {
  id: string;
  name: string;
}

export interface AcademicClass {
  id: string;
  name: string;
}

export interface Section {
  id: string;
  name: string;
}

export interface Enrollment {
  id: string;
  status: string;
  enrolledAt: string;
  sectionId: string | null;

  academicSession: AcademicSession;
  term: Term | null;
  class: AcademicClass;
  section: Section | null;
}

export interface Parent {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string | null;
}

export interface StudentParent {
  id: string;
  relationship: string;
  isPrimary: boolean;
  parent: Parent;
}

export interface Student {
  id: string;
  admissionNumber: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  status: StudentStatus;
  createdAt: string;
  updatedAt: string;
  enrollments: Enrollment[];
  parents?: StudentParent[];
}

export interface StudentListQuery {
  search?: string;
  status?: StudentStatus;
  classId?: string;
  sectionId?: string;
  academicSessionId?: string;
  termId?: string;
  page?: number;
  limit?: number;
}

export interface StudentListResponse {
  students: Student[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
