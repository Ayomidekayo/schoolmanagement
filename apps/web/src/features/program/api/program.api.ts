import { api } from "../../../lib/api";

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ProgramClassMapping {
  id: string;
  classId: string;
  isActive: boolean;
  academicClass: {
    id: string;
    name: string;
    code: string;
    level?: { id?: string; name: string; code?: string } | null;
  };
}

export interface SchoolProgram {
  id: string;
  schoolId: string;
  name: string;
  code: string;
  description: string | null;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  programClasses?: ProgramClassMapping[];
  _count?: {
    enrollments?: number;
    programClasses?: number;
  };
}

export interface ProgramListQuery {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export interface ProgramListData {
  programs: SchoolProgram[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateProgramInput {
  name: string;
  code: string;
  description?: string;
}

export interface UpdateProgramInput {
  name?: string;
  code?: string;
  description?: string | null;
  isActive?: boolean;
}

function buildProgramQuery(query: ProgramListQuery): string {
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.isActive !== undefined) params.set("isActive", String(query.isActive));
  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 20));
  return params.toString();
}

export async function getSchoolPrograms(
  query: ProgramListQuery = {},
): Promise<ProgramListData> {
  const response = await api<ApiResponse<ProgramListData>>(
    `/programs?${buildProgramQuery(query)}`,
  );
  return response.data;
}

export async function getSchoolProgramById(id: string): Promise<SchoolProgram> {
  const response = await api<ApiResponse<SchoolProgram>>(
    `/programs/${encodeURIComponent(id)}`,
  );
  return response.data;
}

export async function createSchoolProgram(
  input: CreateProgramInput,
): Promise<SchoolProgram> {
  const response = await api<ApiResponse<SchoolProgram>>("/programs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return response.data;
}

export async function updateSchoolProgram(
  id: string,
  input: UpdateProgramInput,
): Promise<SchoolProgram> {
  const response = await api<ApiResponse<SchoolProgram>>(
    `/programs/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
  return response.data;
}

export async function replaceSchoolProgramClasses(
  id: string,
  classIds: string[],
): Promise<ProgramClassMapping[]> {
  const response = await api<ApiResponse<ProgramClassMapping[]>>(
    `/programs/${encodeURIComponent(id)}/classes`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classIds }),
    },
  );
  return response.data;
}

export async function deactivateSchoolProgram(id: string): Promise<SchoolProgram> {
  const response = await api<ApiResponse<SchoolProgram>>(
    `/programs/${encodeURIComponent(id)}/deactivate`,
    { method: "PATCH" },
  );
  return response.data;
}
