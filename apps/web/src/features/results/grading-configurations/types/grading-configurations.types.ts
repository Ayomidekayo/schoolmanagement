
/*
 * ============================================================
 * GRADING CONFIGURATION TYPES
 * ============================================================
 */

export type GradingEntryMode =
  | "AUTOMATIC"
  | "MANUAL"
  | "HYBRID";

export type GradingComponentType =
  | "ASSESSMENT"
  | "EXAM";

export type GradingConfigurationStatus =
  | "DRAFT"
  | "ACTIVE"
  | "ARCHIVED";

/*
 * ============================================================
 * COMPONENTS
 * ============================================================
 */

export interface GradingComponentInput {
  name: string;
  type: GradingComponentType;
  maximumMarks: number;
  weight: number;
  sequence: number;
}

export interface GradingComponent extends GradingComponentInput {
  id: string;
  configurationId: string;
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

/*
 * ============================================================
 * GRADE BANDS
 * ============================================================
 */

export interface GradeBandInput {
  minimumScore: number;
  maximumScore: number;
  grade: string;
  remark: string;
  sequence: number;
}

export interface GradeBand extends GradeBandInput {
  id: string;
  configurationId: string;
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

/*
 * ============================================================
 * RELATED ACADEMIC RECORDS
 * ============================================================
 */

export interface GradingAcademicSession {
  id: string;
  schoolId: string;
  campusId: string | null;
  name: string;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  isActive: boolean;
  campus: {
    id: string;
    name: string;
    isActive: boolean;
  } | null;
}

export interface GradingAcademicTerm {
  id: string;
  academicSessionId: string;
  name: string;
  sequence: number;
  isCurrent: boolean;
  isActive: boolean;
}

/*
 * ============================================================
 * GRADING CONFIGURATION
 * ============================================================
 */

export interface GradingConfiguration {
  id: string;
  schoolId: string;
  academicSessionId: string;
  termId: string | null;

  name: string;
  entryMode: GradingEntryMode;
  status: GradingConfigurationStatus;

  isDeleted?: boolean;

  createdAt: string;
  updatedAt: string;

  components: GradingComponent[];
  gradeBands: GradeBand[];

  academicSession: GradingAcademicSession;
  term: GradingAcademicTerm | null;
}

/*
 * ============================================================
 * CREATE CONFIGURATION
 * ============================================================
 */

export interface CreateGradingConfigurationInput {
  name: string;
  entryMode: GradingEntryMode;

  academicSessionId: string;
  termId?: string | null;

  // Optional until multi-campus selection is introduced.
  campusId?: string;

  components: GradingComponentInput[];
  gradeBands: GradeBandInput[];
}

/*
 * ============================================================
 * UPDATE CONFIGURATION
 * ============================================================
 */

export interface UpdateGradingConfigurationInput {
  name?: string;
  entryMode?: GradingEntryMode;
  components?: GradingComponentInput[];
  gradeBands?: GradeBandInput[];
}

/*
 * ============================================================
 * LIST FILTERS
 * ============================================================
 */

export interface GradingConfigurationFilters {
  campusId?: string;
  academicSessionId?: string;
  termId?: string;
  status?: GradingConfigurationStatus;
  page?: number;
  pageSize?: number;
}

/*
 * ============================================================
 * APPLICABLE CONFIGURATION
 * ============================================================
 */

export interface ApplicableGradingConfigurationParams {
  campusId?: string;
  academicSessionId?: string;
  termId?: string;
}

/*
 * ============================================================
 * PAGINATION
 * ============================================================
 */

export interface GradingConfigurationPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface GradingConfigurationListData {
  items: GradingConfiguration[];
  pagination: GradingConfigurationPagination;
}
