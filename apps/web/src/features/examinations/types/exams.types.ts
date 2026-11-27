export type ExamTypeValue = "CONTINUOUS_ASSESSMENT" | "MIDTERM" | "FINAL" | "MOCK" | "ENTRANCE" | "CBT" | "OTHER";
export type ExamStatusValue = "DRAFT" | "SCHEDULED" | "OPEN" | "CLOSED" | "PUBLISHED" | "CANCELLED";

export interface ExamApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ExamClassOption {
  id: string;
  name: string;
  code: string;
  sections: Array<{ id: string; name: string; code: string }>;
}

export interface ExamSessionOption {
  id: string;
  name: string;
  isCurrent: boolean;
  terms: Array<{ id: string; name: string; sequence: number; isCurrent: boolean }>;
}

export interface ExamClassSubjectOption {
  id: string;
  teacherId: string | null;
  subject: { id: string; name: string; code: string };
  teacher: { id: string; firstName: string; lastName: string; staffNumber: string } | null;
}

export interface ExamOptions {
  sessions: ExamSessionOption[];
  classes: ExamClassOption[];
  classSubjects: ExamClassSubjectOption[];
}

export interface ExamListItem {
  id: string;
  schoolId: string;
  academicSessionId: string;
  termId: string | null;
  classId: string | null;
  sectionId: string | null;
  name: string;
  type: ExamTypeValue;
  status: ExamStatusValue;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  durationMinutes: number | null;
  createdAt: string;
  updatedAt: string;
  academicSession: { id: string; name: string };
  term: { id: string; name: string; sequence: number } | null;
  academicClass: { id: string; name: string; code: string } | null;
  section: { id: string; name: string; code: string } | null;
  _count: { examSubjects: number; attempts: number };
}

export interface ExamSubjectItem {
  id: string;
  classSubjectId: string;
  totalMarks: number | string;
  passMark: number | string;
  createdAt: string;
  classSubject: {
    id: string;
    subject: { id: string; name: string; code: string };
    teacher: { id: string; firstName: string; lastName: string; staffNumber: string } | null;
  };
  _count: { questions: number; attempts: number; resultItems: number };
}

export interface ExamDetail extends ExamListItem {
  examSubjects: ExamSubjectItem[];
}

export interface ExamListResult {
  items: ExamListItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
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

export interface AssignExamSubjectInput {
  classSubjectId: string;
  totalMarks: number;
  passMark: number;
}
