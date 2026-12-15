// export type ExamTypeValue =
//   | "CONTINUOUS_ASSESSMENT"
//   | "MIDTERM"
//   | "FINAL"
//   | "MOCK"
//   | "ENTRANCE"
//   | "CBT"
//   | "OTHER";

// export type ExamStatusValue =
//   | "DRAFT"
//   | "SCHEDULED"
//   | "OPEN"
//   | "CLOSED"
//   | "PUBLISHED"
//   | "CANCELLED";

// export type ExamPublicationStatusValue =
//   | "UNPUBLISHED"
//   | "PUBLISHED"
//   | "WITHDRAWN";

// export interface ExamApiResponse<T> {
//   success: boolean;
//   message: string;
//   data: T;
// }

// export interface ExamClassOption {
//   id: string;
//   name: string;
//   code: string;
//   sections: Array<{ id: string; name: string; code: string }>;
// }

// export interface ExamSessionOption {
//   id: string;
//   name: string;
//   isCurrent: boolean;
//   terms: Array<{ id: string; name: string; sequence: number; isCurrent: boolean }>;
// }

// export interface ExamClassSubjectOption {
//   id: string;
//   teacherId: string | null;
//   subject: { id: string; name: string; code: string };
//   teacher: { id: string; firstName: string; lastName: string; staffNumber: string } | null;
// }

// export interface ExamOptions {
//   sessions: ExamSessionOption[];
//   classes: ExamClassOption[];
//   classSubjects: ExamClassSubjectOption[];
// }

// export interface ExamListItem {
//   id: string;
//   schoolId: string;
//   academicSessionId: string;
//   termId: string | null;
//   classId: string | null;
//   sectionId: string | null;
//   name: string;
//   type: ExamTypeValue;
//   status: ExamStatusValue;
//   /** Publication is separate from the scheduled lifecycle status. */
//   publicationStatus?: ExamPublicationStatusValue | null;
//   publishedAt?: string | null;
//   withdrawnAt?: string | null;
//   withdrawalReason?: string | null;
//   revisionGroupId?: string | null;
//   revisionNumber?: number;
//   revisionOfId?: string | null;
//   description: string | null;
//   startDate: string | null;
//   endDate: string | null;
//   durationMinutes: number | null;
//   createdAt: string;
//   updatedAt: string;
//   academicSession: { id: string; name: string };
//   term: { id: string; name: string; sequence: number } | null;
//   academicClass: { id: string; name: string; code: string } | null;
//   section: { id: string; name: string; code: string } | null;
//   _count: { examSubjects: number; attempts: number };
// }

// export interface ExamSubjectItem {
//   id: string;
//   classSubjectId: string;
//   totalMarks: number | string;
//   passMark: number | string;
//   /** Null means inherit the parent examination default. */
//   durationMinutes: number | null;
//   /** Null means inherit the parent examination window. */
//   scheduledStartAt: string | null;
//   scheduledEndAt: string | null;
//   /** Publication status belongs to this subject paper, not the parent exam. */
//   publicationStatus?: ExamPublicationStatusValue;
//   publishedAt?: string | null;
//   withdrawnAt?: string | null;
//   withdrawalReason?: string | null;
//   shuffleQuestions?: boolean;
//   createdAt: string;
//   classSubject: {
//     id: string;
//     programId?: string | null;
//     program?: { id: string; name: string; code: string } | null;
//     subject: { id: string; name: string; code: string };
//     teacher: { id: string; firstName: string; lastName: string; staffNumber: string } | null;
//   };
//   _count: { questions: number; attempts: number; resultItems: number };
// }

// export interface ExamDetail extends ExamListItem {
//   examSubjects: ExamSubjectItem[];
// }

// export interface ExamListResult {
//   items: ExamListItem[];
//   pagination: { page: number; limit: number; total: number; totalPages: number };
// }

// export interface CreateExamInput {
//   academicSessionId: string;
//   termId?: string | null;
//   classId: string;
//   sectionId?: string | null;
//   name: string;
//   type: ExamTypeValue;
//   description?: string | null;
//   startDate?: string | null;
//   endDate?: string | null;
//   durationMinutes?: number | null;
// }

// export interface AssignExamSubjectInput {
//   classSubjectId: string;
//   totalMarks: number;
//   passMark: number;
// }

// /** Settings that can be changed for an individual subject paper. */
// export interface UpdateExamSubjectInput {
//   totalMarks?: number;
//   passMark?: number;
//   durationMinutes?: number | null;
//   scheduledStartAt?: string | null;
//   scheduledEndAt?: string | null;
// }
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

export type ExamPublicationStatusValue =
  | "UNPUBLISHED"
  | "PUBLISHED"
  | "WITHDRAWN";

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
  /** Publication is separate from the scheduled lifecycle status. */
  publicationStatus?: ExamPublicationStatusValue | null;
  publishedAt?: string | null;
  withdrawnAt?: string | null;
  withdrawalReason?: string | null;
  revisionGroupId?: string | null;
  revisionNumber?: number;
  revisionOfId?: string | null;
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
  publicationStatus?: ExamPublicationStatusValue;
  publishedAt?: string | null;
  withdrawnAt?: string | null;
  withdrawalReason?: string | null;
  totalMarks: number | string;
  passMark: number | string;
  /** Null means inherit the parent examination default. */
  durationMinutes: number | null;
  /** Null means inherit the parent examination window. */
  scheduledStartAt: string | null;
  scheduledEndAt: string | null;
  shuffleQuestions: boolean;
  sectionId: string | null;
  section: { id: string; name: string; code: string } | null;
  createdAt: string;
  classSubject: {
    id: string;
    programId?: string | null;
    program?: { id: string; name: string; code: string } | null;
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
  name: string;
  type: ExamTypeValue;
  description?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  durationMinutes?: number | null;
}

export interface AssignExamSubjectInput {
  classSubjectId: string;
  /** Omit for one shared paper across the entire class. Supply one or more IDs to create independent papers for those sections. */
  sectionIds?: string[];
  totalMarks: number;
  passMark: number;
  shuffleQuestions?: boolean;
}

/** Settings that can be changed for an individual subject paper. */
export interface UpdateExamSubjectInput {
  totalMarks?: number;
  passMark?: number;
  durationMinutes?: number | null;
  scheduledStartAt?: string | null;
  scheduledEndAt?: string | null;
  /** May be changed only while the paper is unpublished and has no attempts/results. */
  shuffleQuestions?: boolean;
}
