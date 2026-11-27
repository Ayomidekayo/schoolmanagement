import { api } from "../../../lib/api";

import type {
  ClassSubjectListQuery,
  ClassSubjectListResponse,
  ClassSubjectMutationResponse,
  ClassSubjectResponse,
  CreateClassSubjectInput,
  TeacherLookupResponse,
  UpdateClassSubjectInput,
} from "../types/class-subject.types";

function buildQueryString(
  query: ClassSubjectListQuery = {},
) {
  const params = new URLSearchParams();

  if (query.search) {
    params.set("search", query.search);
  }

  if (query.classId) {
    params.set("classId", query.classId);
  }

  if (query.subjectId) {
    params.set("subjectId", query.subjectId);
  }

  if (query.teacherId) {
    params.set("teacherId", query.teacherId);
  }

  if (query.programId) {
  params.set("programId", query.programId);
}

if (query.departmentScope) {
  params.set("departmentScope", query.departmentScope);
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

export async function getClassSubjects(
  query: ClassSubjectListQuery = {},
) {
  return api<ClassSubjectListResponse>(
    `/class-subjects${buildQueryString(query)}`,
    {
      method: "GET",
    },
  );
}

export async function getClassSubjectById(
  id: string,
) {
  return api<ClassSubjectResponse>(
    `/class-subjects/${id}`,
    {
      method: "GET",
    },
  );
}

export async function createClassSubject(
  input: CreateClassSubjectInput,
) {
  return api<ClassSubjectMutationResponse>(
    "/class-subjects",
    {
      method: "POST",
      body: input,
    },
  );
}

export async function updateClassSubject(
  id: string,
  input: UpdateClassSubjectInput,
) {
  return api<ClassSubjectMutationResponse>(
    `/class-subjects/${id}`,
    {
      method: "PATCH",
      body: input,
    },
  );
}

export async function deactivateClassSubject(
  id: string,
) {
  return api<ClassSubjectMutationResponse>(
    `/class-subjects/${id}/deactivate`,
    {
      method: "PATCH",
    },
  );
}

export async function reactivateClassSubject(
  id: string,
) {
  return api<ClassSubjectMutationResponse>(
    `/class-subjects/${id}/reactivate`,
    {
      method: "PATCH",
    },
  );
}

export async function lookupTeachers(
  search = "",
) {
  const params = new URLSearchParams();

  params.set("staffType", "TEACHER");
  params.set("status", "ACTIVE");
  params.set("limit", "50");

  if (search.trim()) {
    params.set("search", search.trim());
  }

  return api<TeacherLookupResponse>(
    `/staff/lookup?${params.toString()}`,
    {
      method: "GET",
    },
  );
}