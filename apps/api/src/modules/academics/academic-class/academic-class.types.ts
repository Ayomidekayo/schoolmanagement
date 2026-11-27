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
  createdAt: Date;
  updatedAt: Date;

  level: AcademicClassLevel;

  _count?: AcademicClassCounts;
}

export interface AcademicClassListQuery {
  search?: string;
  levelId?: string;
  isActive?: boolean;
  page: number;
  limit: number;
}

export interface AcademicClassPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AcademicClassListResult {
  items: AcademicClass[];
  pagination: AcademicClassPagination;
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
  academicSessionId?: string;
  termId?: string;
  levelId?: string;
  isActive?: boolean;
  page: number;
  limit: number;
}