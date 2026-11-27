import { api } from "../../../lib/api";

import type {
  AcademicClassListQuery,
  AcademicClassListResponse,
  AcademicClassMutationResponse,
  AcademicClassResponse,
  CreateAcademicClassInput,
  UpdateAcademicClassInput,
} from "../types/academic-class.types";

function buildQueryString(
  query: AcademicClassListQuery = {},
): string {
  const params = new URLSearchParams();

  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }

  if (query.levelId) {
    params.set("levelId", query.levelId);
  }

  if (query.isActive !== undefined) {
    params.set(
      "isActive",
      String(query.isActive),
    );
  }

  if (query.page !== undefined) {
    params.set(
      "page",
      String(query.page),
    );
  }

  if (query.limit !== undefined) {
    params.set(
      "limit",
      String(query.limit),
    );
  }

  const queryString = params.toString();

  return queryString
    ? `?${queryString}`
    : "";
}

/* -------------------------------------------------------------------------- */
/* List                                                                       */
/* -------------------------------------------------------------------------- */

export async function getAcademicClasses(
  query: AcademicClassListQuery = {},
) {
  return api<AcademicClassListResponse>(
    `/academic-classes${buildQueryString(query)}`,
    {
      method: "GET",
      auth: true,
    },
  );
}

/* -------------------------------------------------------------------------- */
/* Details                                                                    */
/* -------------------------------------------------------------------------- */

export async function getAcademicClassById(
  id: string,
) {
  return api<AcademicClassResponse>(
    `/academic-classes/${id}`,
    {
      method: "GET",
      auth: true,
    },
  );
}

/* -------------------------------------------------------------------------- */
/* Create                                                                     */
/* -------------------------------------------------------------------------- */

export async function createAcademicClass(
  input: CreateAcademicClassInput,
) {
  return api<AcademicClassResponse>(
    "/academic-classes",
    {
      method: "POST",
      auth: true,
      body: input,
    },
  );
}

/* -------------------------------------------------------------------------- */
/* Update                                                                     */
/* -------------------------------------------------------------------------- */

export async function updateAcademicClass(
  id: string,
  input: UpdateAcademicClassInput,
) {
  return api<AcademicClassResponse>(
    `/academic-classes/${id}`,
    {
      method: "PATCH",
      auth: true,
      body: input,
    },
  );
}

/* -------------------------------------------------------------------------- */
/* Deactivate                                                                 */
/* -------------------------------------------------------------------------- */

export async function deactivateAcademicClass(
  id: string,
) {
  return api<AcademicClassMutationResponse>(
    `/academic-classes/${id}/deactivate`,
    {
      method: "PATCH",
      auth: true,
    },
  );
}

/* -------------------------------------------------------------------------- */
/* Reactivate                                                                 */
/* -------------------------------------------------------------------------- */

export async function reactivateAcademicClass(
  id: string,
) {
  return api<AcademicClassMutationResponse>(
    `/academic-classes/${id}/reactivate`,
    {
      method: "PATCH",
      auth: true,
    },
  );
}