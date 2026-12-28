import { api } from "../../../lib/api";

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface AcademicSession {
  id: string;
  name: string;
  startDate?: string | null;
  endDate?: string | null;
  isCurrent: boolean;
  isActive: boolean;
}

export interface AcademicTerm {
  id: string;
  name: string;
  startDate?: string | null;
  endDate?: string | null;
  sequence: number;
  isCurrent: boolean;
  isActive: boolean;
}

export interface AcademicClass {
  id: string;
  name: string;
  code: string;
  levelId: string;
  sequence?: number | null;
  isActive: boolean;
}

export interface AcademicSection {
  id: string;
  name: string;
  code: string;
  classId: string;
  capacity?: number | null;
  isActive: boolean;
}

export interface AcademicProgram {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  isActive: boolean;
}

export interface CurrentAcademicContext {
  academicSessionId: string;
  academicSessionName: string;
  termId: string;
  termName: string;
  campusId: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * The academic-term endpoint has been used with more than one response
 * envelope. Normalize supported list shapes, but never silently turn an
 * unexpected payload into an empty list.
 */
function extractAcademicTerms(payload: unknown): AcademicTerm[] | null {
  if (Array.isArray(payload)) {
    return payload as AcademicTerm[];
  }

  if (!isRecord(payload)) {
    return null;
  }

  if (Array.isArray(payload.terms)) {
    return payload.terms as AcademicTerm[];
  }

  if (Array.isArray(payload.items)) {
    return payload.items as AcademicTerm[];
  }

  if (Array.isArray(payload.data)) {
    return payload.data as AcademicTerm[];
  }

  // Also support envelopes such as { data: { terms: [...] } } and
  // { academicSession: { terms: [...] } }.
  const nestedData = extractAcademicTerms(payload.data);
  if (nestedData) return nestedData;

  const academicSession = extractAcademicTerms(payload.academicSession);
  if (academicSession) return academicSession;

  return null;
}

/* These list endpoints remain available for other academic screens. */
export async function getAcademicSessions(): Promise<AcademicSession[]> {
  const response = await api<ApiResponse<{
    items: AcademicSession[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }>>("/academic-sessions?isActive=true&page=1&limit=100");

  return response.data.items;
}

export async function getAcademicTerms(
  academicSessionId: string,
): Promise<AcademicTerm[]> {
  const response = await api<ApiResponse<unknown>>(
    `/academic-terms/session/${encodeURIComponent(academicSessionId)}`,
  );

  const terms = extractAcademicTerms(response.data);
  if (terms) return terms;

  console.error("Unexpected academic terms response:", response.data);
  throw new Error(
    "The academic terms service returned an unexpected response. Refresh the page or contact your administrator.",
  );
}

export async function getAcademicClasses(): Promise<AcademicClass[]> {
  const response = await api<ApiResponse<{
    items: AcademicClass[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    academicContext: {
      academicSessionId: string;
      academicSessionName: string;
      termId: string;
      termName: string;
    };
  }>>("/academic-classes");

  return response.data.items;
}

export async function getAcademicSections(
  classId: string,
): Promise<AcademicSection[]> {
  const params = new URLSearchParams({ classId });

  const response = await api<ApiResponse<{
    items: AcademicSection[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    academicContext: {
      academicSessionId: string;
      academicSessionName: string;
      termId: string;
      termName: string;
    };
  }>>(`/sections?${params.toString()}`);

  return response.data.items ?? [];
}

/**
 * Departments/programs are class-specific. Do not request the whole
 * school program list for a student's placement form.
 */
export async function getAcademicProgramsForClass(
  classId: string,
): Promise<AcademicProgram[]> {
  const response = await api<ApiResponse<{ programs: AcademicProgram[] }>>(
    `/programs/by-class/${encodeURIComponent(classId)}`,
  );

  return response.data.programs;
}
