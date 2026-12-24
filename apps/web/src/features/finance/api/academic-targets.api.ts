import { api } from "../../../lib/api";
import type { ApiEnvelope } from "../types/finance.types";

export interface AcademicClassOption {
  id: string;
  name: string;
  code: string;
  level?: {
    id: string;
    name: string;
    code: string;
    sequence?: number | null;
  } | null;
}

interface AcademicClassListData {
  items: AcademicClassOption[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  academicContext?: unknown;
}

/**
 * Backend mount: app.use("/api/v1/academic-classes", academicClassRoutes).
 * The API client already applies the /api/v1 prefix.
 */
export const ACADEMIC_CLASSES_ENDPOINT = "/academic-classes";

export async function getAcademicClassesForFinance(input: {
  academicSessionId: string;
  /**
   * Optional when the fee structure is session-wide or has no stored term.
   * The academic-class service still resolves and validates a required term
   * for its enrollment-count context (using the selected/current term).
   */
  termId?: string | null;
  campusId?: string | null;
}): Promise<AcademicClassOption[]> {
  const params = new URLSearchParams({
    academicSessionId: input.academicSessionId,
    page: "1",
    limit: "100",
    isActive: "true",
  });

  if (input.termId) params.set("termId", input.termId);
  if (input.campusId) params.set("campusId", input.campusId);

  const response = await api<ApiEnvelope<AcademicClassListData | AcademicClassOption[]>>(
    `${ACADEMIC_CLASSES_ENDPOINT}?${params.toString()}`,
  );

  const data = response.data;
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.items) ? data.items : [];
}
