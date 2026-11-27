/* =========================================
   SECTION CLASS
========================================= */

export interface SectionClass {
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

/* =========================================
   SECTION COUNTS
========================================= */

export interface SectionCounts {
  enrollments: number;
  attendanceSessions: number;
  termResults: number;
}

/* =========================================
   SECTION
========================================= */

export interface Section {
  id: string;
  classId: string;
  name: string;
  code: string;
  sequence: number | null;
  capacity: number | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  class: SectionClass;

  // Present in the period-aware list response.
  // Not necessarily returned by structural findById.
  _count?: SectionCounts;
}

/* =========================================
   SECTION LIST QUERY
========================================= */

export interface SectionListQuery {
  search?: string;
  classId?: string;
  levelId?: string;

  // Optional frontend filters.
  // The service resolves the default when omitted.
  academicSessionId?: string;
  termId?: string;

  isActive?: boolean;

  page: number;
  limit: number;
}

/* =========================================
   REPOSITORY QUERY
========================================= */

/**
 * The repository must always receive resolved
 * academic context from the service.
 *
 * These two fields are therefore mandatory.
 */

export interface SectionRepositoryListQuery
  extends SectionListQuery {
  academicSessionId: string;
  termId: string;
}

/* =========================================
   PAGINATION
========================================= */

export interface SectionPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/* =========================================
   SECTION LIST RESULT
========================================= */

/**
 * Repository response.
 */

export interface SectionListResult {
  items: Section[];
  pagination: SectionPagination;
}

/**
 * Service response.
 *
 * The generic allows the resolver's actual context
 * type to be supplied without duplicating its definition.
 */

export interface SectionListResponse<
  TAcademicContext = unknown,
> extends SectionListResult {
  academicContext: TAcademicContext;
}

/* =========================================
   CREATE SECTION
========================================= */

export interface CreateSectionInput {
  classId: string;
  name: string;
  code: string;
  sequence?: number;
  capacity?: number;
  isActive?: boolean;
}

/* =========================================
   UPDATE SECTION
========================================= */

export interface UpdateSectionInput {
  classId?: string;
  name?: string;
  code?: string;
  sequence?: number;
  capacity?: number | null;
  isActive?: boolean;
}