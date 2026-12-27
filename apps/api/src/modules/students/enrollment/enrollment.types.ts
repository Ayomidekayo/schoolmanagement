export interface CreateEnrollmentInput {
  studentId: string;
  academicSessionId?: string;
  termId?: string | null;
  classId: string;
  sectionId?: string | null;
  programId?: string | null;
}

export interface UpdateEnrollmentInput {
  termId?: string | null;
  classId?: string;
  sectionId?: string | null;
  programId?: string | null;
  status?: "ACTIVE" | "COMPLETED" | "TRANSFERRED" | "WITHDRAWN";
}

export interface ChangeEnrollmentInput {
  academicSessionId: string;
  termId: string;
  classId: string;
  sectionId?: string | null;
  programId?: string | null;
}
