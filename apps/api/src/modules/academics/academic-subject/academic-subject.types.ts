export interface AcademicSubject {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  description: string | null;
  isCompulsory: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  _count?: {
    classSubjects: number;
  };
}

export interface AcademicSubjectListQuery {
  search?: string;
  isActive?: boolean;
  isCompulsory?: boolean;
  page: number;
  limit: number;
}

export interface AcademicSubjectPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AcademicSubjectListResult {
  items: AcademicSubject[];
  pagination: AcademicSubjectPagination;
}

export interface CreateAcademicSubjectInput {
  name: string;
  code: string;
  description?: string;
  isCompulsory?: boolean;
  isActive?: boolean;
}

export interface UpdateAcademicSubjectInput {
  name?: string;
  code?: string;
  description?: string | null;
  isCompulsory?: boolean;
  isActive?: boolean;
}