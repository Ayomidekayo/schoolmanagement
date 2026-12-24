export type GradingEntryMode = "MANUAL" | "AUTOMATIC" | "HYBRID";

export type GradingConfigurationStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

/**
 * Scope used to calculate an overall term position.
 * CLASS ranks across sections in the same class/programme cohort.
 * SECTION ranks students separately inside their section.
 */
export type TermRankingScope = "CLASS" | "SECTION";

/** Scope used to compare students for each individual subject position. */
export type SubjectRankingScope = "CLASS" | "SECTION";

export type GradingComponentType = "ASSESSMENT" | "EXAM";

export interface GradingComponentInput {
  name: string;
  type: GradingComponentType;
  maximumMarks: number;
  weight: number;
  sequence: number;
}

export interface GradeBandInput {
  minimumScore: number;
  maximumScore: number;
  grade: string;
  remark: string;
  isPassing: boolean;
  sequence: number;
}

export interface GradingConfigurationComponent extends GradingComponentInput {
  id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GradingConfigurationGradeBand extends Omit<GradeBandInput, "isPassing"> {
  id: string;
  isPassing: boolean | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface GradingConfigurationAcademicSession {
  id: string;
  name: string;
  isActive: boolean;
  startDate?: string | null;
  endDate?: string | null;
  isCurrent?: boolean;
}

export interface GradingConfigurationTerm {
  id: string;
  academicSessionId: string;
  name: string;
  sequence: number;
  isActive: boolean;
  isCurrent?: boolean;
}

export interface GradingConfiguration {
  id: string;
  schoolId?: string;
  academicSessionId: string;
  termId: string | null;
  name: string;
  entryMode: GradingEntryMode;
  /** Older API responses may omit this; the UI treats omission as CLASS. */
  rankingScope?: TermRankingScope;
  /** Older API responses may omit this; the UI treats omission as CLASS. */
  subjectRankingScope?: SubjectRankingScope;
  status: GradingConfigurationStatus;
  components: GradingConfigurationComponent[];
  gradeBands: GradingConfigurationGradeBand[];
  academicSession: GradingConfigurationAcademicSession;
  term: GradingConfigurationTerm | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGradingConfigurationInput {
  academicSessionId: string;
  termId?: string | null;
  campusId?: string;
  name: string;
  entryMode: GradingEntryMode;
  rankingScope: TermRankingScope;
  subjectRankingScope: SubjectRankingScope;
  components: GradingComponentInput[];
  gradeBands: GradeBandInput[];
}

export interface UpdateGradingConfigurationInput {
  name?: string;
  entryMode?: GradingEntryMode;
  rankingScope?: TermRankingScope;
  subjectRankingScope?: SubjectRankingScope;
  components?: GradingComponentInput[];
  gradeBands?: GradeBandInput[];
}

export interface GradingConfigurationFilters {
  academicSessionId?: string;
  termId?: string;
  status?: GradingConfigurationStatus;
  page?: number;
  pageSize?: number;
}

export interface GradingConfigurationListData {
  items: GradingConfiguration[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface ApplicableGradingConfigurationParams {
  academicSessionId?: string;
  termId?: string;
}
