import { api } from "../../../lib/api";

export type ExamPublicationStatus = "UNPUBLISHED" | "PUBLISHED" | "WITHDRAWN";

export interface SubjectPublicationSnapshot {
  id: string;
  status: string;
  publicationStatus: ExamPublicationStatus;
  publishedAt: string | null;
  withdrawnAt: string | null;
  withdrawalReason: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const BASE = "/exam-publication";

/** Publish selected subject papers, or all currently unpublished papers when IDs are omitted. */
export async function publishExamSubjects(examId: string, subjectIds?: string[]) {
  const response = await api<ApiResponse<SubjectPublicationSnapshot>>(
    `${BASE}/${encodeURIComponent(examId)}/subjects/publish`,
    {
      method: "POST",
      body: subjectIds ? { subjectIds } : {},
    },
  );
  return response.data;
}

/** Withdraw selected published papers. The reason is mandatory for audit history. */
export async function withdrawExamSubjects(
  examId: string,
  input: { subjectIds: string[]; reason: string },
) {
  const response = await api<ApiResponse<SubjectPublicationSnapshot>>(
    `${BASE}/${encodeURIComponent(examId)}/subjects/withdraw`,
    { method: "POST", body: input },
  );
  return response.data;
}

/** Republish selected withdrawn papers. */
export async function republishExamSubjects(
  examId: string,
  input: { subjectIds: string[]; reason?: string },
) {
  const response = await api<ApiResponse<SubjectPublicationSnapshot>>(
    `${BASE}/${encodeURIComponent(examId)}/subjects/republish`,
    { method: "POST", body: input },
  );
  return response.data;
}
