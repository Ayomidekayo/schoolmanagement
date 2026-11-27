export interface AcademicSessionCampus {
  id: string;
  name: string;
  code: string;
}

export interface TermFormValues {
  name: string;
  startDate?: string;
  endDate?: string;
  sequence: number;
  isCurrent: boolean;
  isActive: boolean;
}

export interface AcademicTerm {
  id: string;
  academicSessionId: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  sequence: number;
  isCurrent: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicSession {
  id: string;
  schoolId: string;
  campusId: string | null;
  name: string;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  campus: AcademicSessionCampus | null;
  terms?: AcademicTerm[];

  _count?: {
    terms: number;
  };
}

export interface AcademicSessionPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AcademicSessionListData {
  items: AcademicSession[];
  pagination: AcademicSessionPagination;
}

export interface AcademicSessionListResponse {
  success: boolean;
  message: string;
  data: AcademicSessionListData;
}

export interface AcademicSessionResponse {
  success: boolean;
  message: string;
  data: AcademicSession;
}

export interface CreateAcademicSessionInput {
  name: string;
  campusId?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  isActive?: boolean;
}

export interface UpdateAcademicSessionInput {
  name?: string;
  campusId?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  isCurrent?: boolean;
  isActive?: boolean;
}

export interface AcademicSessionListQuery {
  search?: string;
  isCurrent?: boolean;
  isActive?: boolean;
  campusId?: string;
  page?: number;
  limit?: number;
}

export interface CreateTermInput {
  name: string;
  startDate?: string;
  endDate?: string;
  sequence: number;
  isCurrent?: boolean;
  isActive?: boolean;
}

export interface UpdateTermInput {
  name?: string;
  startDate?: string | null;
  endDate?: string | null;
  sequence?: number;
  isCurrent?: boolean;
  isActive?: boolean;
}

export interface TermResponse {
  success: boolean;
  message: string;
  data: AcademicTerm;
}

export interface TermsResponse {
  success: boolean;
  message: string;
  data: AcademicTerm[];
}

export interface DeleteAcademicSessionResponse {
  success: boolean;
  message: string;
}