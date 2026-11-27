import { api } from "../../../lib/api";

import type {
  AcademicClassSubject,
  AcademicClassSubjectListQuery,
  AcademicClassSubjectListResponse,
  CreateAcademicClassSubjectInput,
  UpdateAcademicClassSubjectInput,
} from "../types/academic-class-subject.types";

function buildQuery(
  query: AcademicClassSubjectListQuery,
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

  if (query.isActive !== undefined) {
    params.set(
      "isActive",
      String(query.isActive),
    );
  }

  if (query.isCompulsory !== undefined) {
    params.set(
      "isCompulsory",
      String(query.isCompulsory),
    );
  }

  params.set(
    "page",
    String(query.page ?? 1),
  );

  params.set(
    "limit",
    String(query.limit ?? 20),
  );

  return params.toString();
}

export async function getAcademicClassSubjects(
  query: AcademicClassSubjectListQuery = {},
) {
  const params = buildQuery(query);

  return api<AcademicClassSubjectListResponse>(
    `/academic-class-subjects?${params}`,
  );
}

export async function getAcademicClassSubjectById(
  id: string,
) {
  return api<{
    success: boolean;
    message: string;
    data: AcademicClassSubject;
  }>(
    `/academic-class-subjects/${id}`,
  );
}

export async function createAcademicClassSubject(
  data: CreateAcademicClassSubjectInput,
) {
  return api<{
    success: boolean;
    message: string;
    data: AcademicClassSubject;
  }>(
    "/academic-class-subjects",
    {
      method: "POST",
      body: data,
    },
  );
}

export async function updateAcademicClassSubject(
  id: string,
  data: UpdateAcademicClassSubjectInput,
) {
  return api<{
    success: boolean;
    message: string;
    data: AcademicClassSubject;
  }>(
    `/academic-class-subjects/${id}`,
    {
      method: "PATCH",
      body: data,
    },
  );
}

export async function deactivateAcademicClassSubject(
  id: string,
) {
  return api<{
    success: boolean;
    message: string;
    data: AcademicClassSubject;
  }>(
    `/academic-class-subjects/${id}/deactivate`,
    {
      method: "PATCH",
    },
  );
}

export async function reactivateAcademicClassSubject(
  id: string,
) {
  return api<{
    success: boolean;
    message: string;
    data: AcademicClassSubject;
  }>(
    `/academic-class-subjects/${id}/reactivate`,
    {
      method: "PATCH",
    },
  );
}