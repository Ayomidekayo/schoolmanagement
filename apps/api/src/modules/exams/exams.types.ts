export type ExamTypeValue =
  | "CONTINUOUS_ASSESSMENT"
  | "MIDTERM"
  | "FINAL"
  | "MOCK"
  | "ENTRANCE"
  | "CBT"
  | "OTHER";

export type ExamStatusValue =
  | "DRAFT"
  | "SCHEDULED"
  | "OPEN"
  | "CLOSED"
  | "PUBLISHED"
  | "CANCELLED";

/**
 * Examination listing filters.
 */
export interface ExamListQuery {
  search?: string;
  academicSessionId?: string;
  termId?: string;
  classId?: string;
  sectionId?: string;
  status?: ExamStatusValue;
  page: number;
  limit: number;
}

/**
 * Creates the parent examination.
 *
 * startDate and endDate define the overall examination period.
 * durationMinutes is the default duration inherited by new subject papers.
 */
export interface CreateExamInput {
  academicSessionId: string;
  termId?: string | null;
  classId: string;
  sectionId?: string | null;
  name: string;
  type: ExamTypeValue;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  durationMinutes?: number | null;
}

/**
 * Updates parent examination details.
 */
export interface UpdateExamInput {
  termId?: string | null;
  sectionId?: string | null;
  name?: string;
  type?: ExamTypeValue;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  durationMinutes?: number | null;
}

/**
 * Assigns a subject paper to an examination.
 */
export interface AssignExamSubjectInput {
  classSubjectId: string;
  totalMarks: number;
  passMark: number;
}

/**
 * Updates an individual subject paper.
 *
 * durationMinutes:
 *   null = inherit the parent examination's default duration.
 *
 * scheduledStartAt / scheduledEndAt:
 *   null = inherit the parent examination's overall time window.
 */
export interface UpdateExamSubjectInput {
  totalMarks?: number;
  passMark?: number;
  shuffleQuestions?: boolean;

  durationMinutes?: number | null;
  scheduledStartAt?: string | null;
  scheduledEndAt?: string | null;
}

/**
 * Pagination metadata.
 */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Examination listing response.
 */
export interface ExamListResult {
  items: unknown[];
  pagination: Pagination;
}



///



export interface AssignExamSubjectInput {
  classSubjectId: string;
  /** Omit for one shared paper for all sections; otherwise create one paper per ID. */
  sectionIds?: string[];
  totalMarks: number;
  passMark: number;
  shuffleQuestions?: boolean;
}

export interface UpdateExamSubjectInput {
  totalMarks?: number;
  passMark?: number;
  durationMinutes?: number | null;
  scheduledStartAt?: string | null;
  scheduledEndAt?: string | null;
  shuffleQuestions?: boolean;
}