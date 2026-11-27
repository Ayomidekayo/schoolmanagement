import { api } from "../../../lib/api";

import type {
  AcademicSubjectListQuery,
  AcademicSubjectListResponse,
  AcademicSubjectMutationResponse,
  AcademicSubjectResponse,
  CreateAcademicSubjectInput,
  UpdateAcademicSubjectInput,
} from "../types/academic-subject.types";

function buildQueryString(
  query: AcademicSubjectListQuery = {},
): string {
  const params = new URLSearchParams();

  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }

  if (query.isActive !== undefined) {
    params.set("isActive", String(query.isActive));
  }

  if (query.isCompulsory !== undefined) {
    params.set(
      "isCompulsory",
      String(query.isCompulsory),
    );
  }

  if (query.page !== undefined) {
    params.set("page", String(query.page));
  }

  if (query.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  const queryString = params.toString();

  return queryString ? `?${queryString}` : "";
}

/**
 * List subjects
 */
export async function getAcademicSubjects(
  query: AcademicSubjectListQuery = {},
): Promise<AcademicSubjectListResponse> {
  return api<AcademicSubjectListResponse>(
    `/academic-subjects${buildQueryString(query)}`,
    {
      method: "GET",
    },
  );
}

/**
 * Get one subject
 */
export async function getAcademicSubjectById(
  id: string,
): Promise<AcademicSubjectResponse> {
  return api<AcademicSubjectResponse>(
    `/academic-subjects/${id}`,
    {
      method: "GET",
    },
  );
}

/**
 * Create subject
 */
export async function createAcademicSubject(
  input: CreateAcademicSubjectInput,
): Promise<AcademicSubjectMutationResponse> {
  return api<AcademicSubjectMutationResponse>(
    "/academic-subjects",
    {
      method: "POST",
      body: input,
    },
  );
}

/**
 * Update subject
 */
export async function updateAcademicSubject(
  id: string,
  input: UpdateAcademicSubjectInput,
): Promise<AcademicSubjectMutationResponse> {
  return api<AcademicSubjectMutationResponse>(
    `/academic-subjects/${id}`,
    {
      method: "PATCH",
      body: input,
    },
  );
}

/**
 * Deactivate subject
 */
export async function deactivateAcademicSubject(
  id: string,
): Promise<AcademicSubjectMutationResponse> {
  return api<AcademicSubjectMutationResponse>(
    `/academic-subjects/${id}/deactivate`,
    {
      method: "PATCH",
    },
  );
}

/**
 * Reactivate subject
 */
export async function reactivateAcademicSubject(
  id: string,
): Promise<AcademicSubjectMutationResponse> {
  return api<AcademicSubjectMutationResponse>(
    `/academic-subjects/${id}/reactivate`,
    {
      method: "PATCH",
    },
  );
}