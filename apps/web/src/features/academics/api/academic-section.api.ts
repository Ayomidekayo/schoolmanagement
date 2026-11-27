import { api } from "../../../lib/api";

import type {
  AcademicSectionListQuery,
  AcademicSectionListResponse,
  AcademicSectionMutationResponse,
  AcademicSectionResponse,
  CreateAcademicSectionInput,
  UpdateAcademicSectionInput,
} from "../types/academic-section.types";


function buildQueryString(
  query: AcademicSectionListQuery = {},
): string {
  const params = new URLSearchParams();

  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }

  if (query.classId) {
    params.set("classId", query.classId);
  }

  if (query.levelId) {
    params.set("levelId", query.levelId);
  }

  if (query.isActive !== undefined) {
    params.set("isActive", String(query.isActive));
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


// ============================================================
// LIST
// ============================================================

export async function getAcademicSections(
  query: AcademicSectionListQuery = {},
) {
  return api<AcademicSectionListResponse>(
    `/sections${buildQueryString(query)}`,
    {
      method: "GET",
      auth: true,
    },
  );
}


// ============================================================
// GET BY ID
// ============================================================

export async function getAcademicSectionById(
  id: string,
) {
  return api<AcademicSectionResponse>(
    `/sections/${id}`,
    {
      method: "GET",
      auth: true,
    },
  );
}


// ============================================================
// CREATE
// ============================================================

export async function createAcademicSection(
  input: CreateAcademicSectionInput,
) {
  return api<AcademicSectionMutationResponse>(
    "/sections",
    {
      method: "POST",
      auth: true,
      body: input,
    },
  );
}


// ============================================================
// UPDATE
// ============================================================

export async function updateAcademicSection(
  id: string,
  input: UpdateAcademicSectionInput,
) {
  return api<AcademicSectionMutationResponse>(
    `/sections/${id}`,
    {
      method: "PATCH",
      auth: true,
      body: input,
    },
  );
}


// ============================================================
// DEACTIVATE
// ============================================================

export async function deactivateAcademicSection(
  id: string,
) {
  return api<AcademicSectionMutationResponse>(
    `/sections/${id}/deactivate`,
    {
      method: "PATCH",
      auth: true,
    },
  );
}


// ============================================================
// REACTIVATE
// ============================================================

export async function reactivateAcademicSection(
  id: string,
) {
  return api<AcademicSectionMutationResponse>(
    `/sections/${id}/reactivate`,
    {
      method: "PATCH",
      auth: true,
    },
  );
}