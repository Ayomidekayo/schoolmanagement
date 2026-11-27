export type ExamTypeValue =
  | "CONTINUOUS_ASSESSMENT"
  | "MIDTERM"
  | "FINAL"
  | "MOCK"
  | "ENTRANCE"
  | "CBT"
  | "OTHER";

export type ExamStatusValue = "DRAFT" | "SCHEDULED" | "OPEN" | "CLOSED" | "PUBLISHED" | "CANCELLED";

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

export interface AssignExamSubjectInput {
  classSubjectId: string;
  totalMarks: number;
  passMark: number;
}

export interface UpdateExamSubjectInput {
  totalMarks?: number;
  passMark?: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ExamListResult {
  items: unknown[];
  pagination: Pagination;
}
