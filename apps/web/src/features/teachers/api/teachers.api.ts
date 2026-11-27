// src/features/teachers/api/teacher.api.ts

import { api } from "../../../lib/api";

import type {
  TeacherListQuery,
  TeacherListResponse,
  TeacherResponse,
} from "../types/teacher.types";

function buildQueryString(
  query: TeacherListQuery = {},
): string {
  const params = new URLSearchParams();

  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }

  if (query.status) {
    params.set("status", query.status);
  }

  if (query.page !== undefined) {
    params.set("page", String(query.page));
  }

  if (query.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  const queryString = params.toString();

  return queryString
    ? `?${queryString}`
    : "";
}

export async function getTeachers(
  query: TeacherListQuery = {},
): Promise<TeacherListResponse> {
  return api<TeacherListResponse>(
    `/teachers${buildQueryString(query)}`,
    {
      method: "GET",
      auth: true,
    },
  );
}

export async function getTeacherById(
  id: string,
): Promise<TeacherResponse> {
  return api<TeacherResponse>(
    `/teachers/${id}`,
    {
      method: "GET",
      auth: true,
    },
  );
}