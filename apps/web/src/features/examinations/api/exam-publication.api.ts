
import { api } from "../../../lib/api";

export type ExamPublicationStatus =
  | "UNPUBLISHED"
  | "PUBLISHED"
  | "WITHDRAWN";

export type ExamPublicationPolicy =
  | "ADMIN_ONLY"
  | "CLASS_TEACHER_OR_ADMIN"
  | "USERS_WITH_PUBLISH_PERMISSION";

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ExamPublicationSnapshot {
  id: string;
  status: string;
  publicationStatus: ExamPublicationStatus;
  publishedAt: string | null;
  withdrawnAt: string | null;
  withdrawalReason: string | null;
  revisionGroupId?: string;
  revisionNumber?: number;
  revisionOfId?: string | null;
}

export interface ExamPublicationHistoryEvent {
  id: string;
  action:
    | "PUBLISHED"
    | "REPUBLISHED"
    | "WITHDRAWN"
    | "RETURNED_TO_DRAFT"
    | "REVISION_CREATED";
  reason: string | null;
  details: unknown;
  createdAt: string;
  actorMembership?: {
    id: string;
    user?: {
      firstName: string;
      lastName: string;
      email: string;
    };
  };
}

export interface ExamPublicationPolicyData {
  policy: ExamPublicationPolicy;
  updatedAt: string | null;
}

export interface ExamDraftRevisionResult {
  id: string;
  revisionNumber: number;
}

const BASE_URL = "/exam-publication";

function unwrap<T>(response: ApiResponse<T>): T {
  if (!response || response.success !== true) {
    throw new Error(
      response?.message || "The examination operation failed.",
    );
  }

  return response.data;
}

const jsonHeaders = {
  "Content-Type": "application/json",
};

/* ============================================================
   PUBLICATION HISTORY
============================================================ */

export async function getExamPublicationHistory(
  examId: string,
): Promise<ExamPublicationHistoryEvent[]> {
  const response = await api<
    ApiResponse<ExamPublicationHistoryEvent[]>
  >(
    `${BASE_URL}/${encodeURIComponent(examId)}/history`,
  );

  return unwrap(response);
}

/* ============================================================
   PUBLISH
============================================================ */

export async function publishExam(
  examId: string,
): Promise<ExamPublicationSnapshot> {
  const response = await api<
    ApiResponse<ExamPublicationSnapshot>
  >(
    `${BASE_URL}/${encodeURIComponent(examId)}/publish`,
    { method: "POST" },
  );

  return unwrap(response);
}

/* ============================================================
   WITHDRAW
============================================================ */

export async function withdrawExam(
  examId: string,
  reason: string,
): Promise<ExamPublicationSnapshot> {
  const response = await api<
    ApiResponse<ExamPublicationSnapshot>
  >(
    `${BASE_URL}/${encodeURIComponent(examId)}/withdraw`,
    {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ reason }),
    },
  );

  return unwrap(response);
}

/* ============================================================
   REPUBLISH
============================================================ */

export async function republishExam(
  examId: string,
  reason?: string,
): Promise<ExamPublicationSnapshot> {
  const response = await api<
    ApiResponse<ExamPublicationSnapshot>
  >(
    `${BASE_URL}/${encodeURIComponent(examId)}/republish`,
    {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ reason }),
    },
  );

  return unwrap(response);
}

/* ============================================================
   RETURN TO DRAFT
============================================================ */

export async function returnExamToDraft(
  examId: string,
  reason?: string,
): Promise<ExamPublicationSnapshot> {
  const response = await api<
    ApiResponse<ExamPublicationSnapshot>
  >(
    `${BASE_URL}/${encodeURIComponent(examId)}/return-to-draft`,
    {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ reason }),
    },
  );

  return unwrap(response);
}

/* ============================================================
   CREATE REVISION
============================================================ */

export async function createDraftRevision(
  examId: string,
): Promise<ExamDraftRevisionResult> {
  const response = await api<
    ApiResponse<ExamDraftRevisionResult>
  >(
    `${BASE_URL}/${encodeURIComponent(examId)}/revisions`,
    { method: "POST" },
  );

  return unwrap(response);
}

/* ============================================================
   PUBLICATION POLICY
============================================================ */

export async function getExamPublicationPolicy() {
  const response = await api<
    ApiResponse<ExamPublicationPolicyData>
  >(`${BASE_URL}/policy`);

  return unwrap(response);
}

export async function updateExamPublicationPolicy(
  policy: ExamPublicationPolicy,
) {
  const response = await api<
    ApiResponse<ExamPublicationPolicyData>
  >(`${BASE_URL}/policy`, {
    method: "PATCH",
    headers: jsonHeaders,
    body: JSON.stringify({ policy }),
  });

  return unwrap(response);
}
