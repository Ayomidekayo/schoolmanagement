export interface AcademicSubject {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  description: string | null;
  isCompulsory: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  _count?: {
    classSubjects: number;
  };
}

export interface AcademicSubjectPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AcademicSubjectListData {
  items: AcademicSubject[];
  pagination: AcademicSubjectPagination;
}

export interface AcademicSubjectListResponse {
  success: boolean;
  message: string;
  data: AcademicSubjectListData;
}

export interface AcademicSubjectResponse {
  success: boolean;
  message: string;
  data: AcademicSubject;
}

export interface AcademicSubjectMutationResponse {
  success: boolean;
  message: string;
  data?: AcademicSubject;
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

export interface AcademicSubjectListQuery {
  search?: string;
  isActive?: boolean;
  isCompulsory?: boolean;
  page?: number;
  limit?: number;
}