import { api } from "../../../lib/api";
import type { AcademicProgram } from "../../students/api/academic-placement.api";
import type { AcademicTerm } from "../types/academic.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginatedResponse<T> {
  items: T[];
  pagination: Pagination;
}

export interface AcademicSessionOption {
  id: string;
  name: string;
 campusId?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  isCurrent?: boolean;
  isActive?: boolean;
}


export interface TermOption {
  id: string;
  name: string;
  academicSessionId: string;
  isCurrent?: boolean;
  isActive?: boolean;
}

export interface AcademicClassOption {
  id: string;
  name: string;
  code: string;
  levelId: string;
  isActive?: boolean;
}

export interface SectionOption {
  id: string;
  name: string;
  code: string;
  classId: string;
  isActive?: boolean;
}

export interface AcademicProgramOption {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  isActive?: boolean;
}

/* =========================
   Academic Sessions
========================= */

export async function getAcademicSessions(): Promise<
  AcademicSessionOption[]
> {
  const response =
    await api<
      ApiResponse<
        PaginatedResponse<AcademicSessionOption>
      >
    >(
      "/academic-sessions?isActive=true&page=1&limit=100",
    );

  return response.data.items;
}

/* =========================
   Academic Terms
========================= */



/* =========================
   Academic Classes
========================= */

export async function getAcademicClasses(): Promise<
  AcademicClassOption[]
> {
  const response =
    await api<
      ApiResponse<
        PaginatedResponse<AcademicClassOption>
      >
    >(
      "/academic-classes?isActive=true&page=1&limit=100",
    );

  return response.data.items;
}

/* =========================
   Sections
========================= */

export async function getSections(
  classId: string,
): Promise<SectionOption[]> {
  const params = new URLSearchParams({
    classId,
  });

  const response =
    await api<
      ApiResponse<
        | SectionOption[]
        | PaginatedResponse<SectionOption>
        | { sections: SectionOption[] }
      >
    >(`/sections?${params.toString()}`);

  const data = response.data;

  if (Array.isArray(data)) {
    return data;
  }

  if ("items" in data) {
    return data.items;
  }

  return data.sections;
}

/* =========================
   Academic Programs
========================= */

export async function getAcademicPrograms(): Promise<
  AcademicProgramOption[]
> {
  const response =
    await api<
      ApiResponse<
        | AcademicProgramOption[]
        | PaginatedResponse<AcademicProgramOption>
        | { programs: AcademicProgramOption[] }
      >
    >(
      "/programs?isActive=true&limit=100",
    );

  const data = response.data;

  if (Array.isArray(data)) {
    return data;
  }

  if ("items" in data) {
    return data.items;
  }

  return data.programs;
}

export async function getAcademicProgramsForClass(
  classId: string,
): Promise<AcademicProgram[]> {
  const response = await api<
    ApiResponse<{ programs: AcademicProgram[] }>
  >(
    `/programs/by-class/${encodeURIComponent(classId)}`,
  );

  return response.data.programs;
}





/* =========================
   Academic Terms
========================= */

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeTermsResponse<T>(
  response: unknown,
): T[] {
  let payload = response;

  // Unwrap common API response envelopes.
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(payload)) {
      return payload as T[];
    }

    if (!isRecord(payload)) {
      break;
    }

    if (payload.success === false) {
      throw new Error(
        typeof payload.message === "string"
          ? payload.message
          : "Unable to retrieve academic terms.",
      );
    }

    if (Array.isArray(payload.terms)) {
      return payload.terms as T[];
    }

    if (Array.isArray(payload.items)) {
      return payload.items as T[];
    }

    if (payload.data !== undefined) {
      payload = payload.data;
      continue;
    }

    break;
  }

  throw new Error(
    "Invalid academic terms response. An array of terms was expected.",
  );
}

async function fetchAcademicTerms(
  academicSessionId: string,
): Promise<unknown> {
  if (!academicSessionId) {
    throw new Error("Academic session ID is required.");
  }

  return api<unknown>(
    `/academic-terms/session/${encodeURIComponent(academicSessionId)}`,
  );
}

export async function getTerms(
  academicSessionId: string,
): Promise<TermOption[]> {
  const response = await fetchAcademicTerms(academicSessionId);

  return normalizeTermsResponse<TermOption>(response);
}

export async function getAcademicTerms(
  academicSessionId: string,
): Promise<AcademicTerm[]> {
  const response = await fetchAcademicTerms(academicSessionId);

  return normalizeTermsResponse<AcademicTerm>(response);
}

export async function getAcademicSessionsForResults(): Promise<
  AcademicSessionOption[]
> {
  const response = await api<
    ApiResponse<PaginatedResponse<AcademicSessionOption>>
  >("/academic-sessions?page=1&limit=100");

  return response.data.items;
}