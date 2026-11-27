export interface AcademicClassLevel {
  id: string;
  name: string;
  code: string;
  sequence: number;
}

export interface AcademicClassCounts {
  sections: number;
  classSubjects: number;
  enrollments: number;
}

export interface AcademicClass {
  id: string;
  schoolId: string;
  levelId: string;
  name: string;
  code: string;
  sequence: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  level: AcademicClassLevel;
  _count?: AcademicClassCounts;
}

export interface AcademicClassPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AcademicClassListData {
  items: AcademicClass[];
  pagination: AcademicClassPagination;
}

export interface AcademicClassListResponse {
  success: boolean;
  message: string;
  data: AcademicClassListData;
}

export interface AcademicClassResponse {
  success: boolean;
  message: string;
  data: AcademicClass;
}

export interface AcademicClassMutationResponse {
  success: boolean;
  message: string;
  data?: AcademicClass;
}

export interface CreateAcademicClassInput {
  levelId: string;
  name: string;
  code: string;
  sequence?: number;
  isActive?: boolean;
}

export interface UpdateAcademicClassInput {
  levelId?: string;
  name?: string;
  code?: string;
  sequence?: number;
  isActive?: boolean;
}

export interface AcademicClassListQuery {
  search?: string;
  levelId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}