export interface CreateEnrollmentInput {
  studentId: string;
  academicSessionId: string;
  termId?: string;
  classId: string;
  sectionId: string;
  programId:string
}

export interface UpdateEnrollmentInput {
  termId?: string | null;
  classId?: string;
  sectionId?: string;
  programId:string;
  status?:
    | "ACTIVE"
    | "COMPLETED"
    | "TRANSFERRED"
    | "WITHDRAWN";
}