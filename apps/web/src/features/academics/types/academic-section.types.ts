export interface AcademicSectionLevel {
  id: string;
  name: string;
  code: string;
  sequence: number;
}

export interface AcademicSectionClass {
  id: string;
  name: string;
  code: string;
  level: AcademicSectionLevel;
}

export interface AcademicSectionCounts {
  enrollments: number;
  attendanceSessions: number;
  termResults: number;
}

export interface AcademicSection {
  id: string;
  classId: string;
  name: string;
  code: string;
  sequence: number | null;
  capacity: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  class: AcademicSectionClass;
  _count?: AcademicSectionCounts;
}

export interface AcademicSectionPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AcademicSectionListData {
  items: AcademicSection[];
  pagination: AcademicSectionPagination;
}

export interface AcademicSectionListResponse {
  success: boolean;
  message: string;
  data: AcademicSectionListData;
}

export interface AcademicSectionResponse {
  success: boolean;
  message: string;
  data: AcademicSection;
}

export interface AcademicSectionMutationResponse {
  success: boolean;
  message: string;
  data?: AcademicSection;
}

export interface CreateAcademicSectionInput {
  classId: string;
  name: string;
  code: string;
  sequence?: number;
  capacity?: number;
  isActive?: boolean;
}

export interface UpdateAcademicSectionInput {
  classId?: string;
  name?: string;
  code?: string;
  sequence?: number;
  capacity?: number | null;
  isActive?: boolean;
}

export interface AcademicSectionListQuery {
  search?: string;
  classId?: string;
  levelId?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}