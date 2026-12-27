import { api } from "../../../lib/api";

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export type EnrollmentStatus =
  | "ACTIVE"
  | "COMPLETED"
  | "TRANSFERRED"
  | "WITHDRAWN";

export interface Enrollment {
  id: string;
  studentId: string;
  academicSessionId: string;
  termId: string | null;
  programId: string | null;
  classId: string;
  sectionId: string | null;
  status: EnrollmentStatus;
  enrolledAt: string;
  completedAt?: string | null;

  student?: {
    id: string;
    admissionNumber: string;
    firstName: string;
    middleName?: string | null;
    lastName: string;
    profilePhotoUrl?: string | null;
  };

  academicSession?: {
    id: string;
    name: string;
  };

  term?: {
    id: string;
    name: string;
  } | null;

  program?: {
    id: string;
    name: string;
    code?: string;
  } | null;

  class?: {
    id: string;
    name: string;
    code?: string;
  };

  section?: {
    id: string;
    name: string;
    code?: string;
  } | null;
}

export interface CreateEnrollmentInput {
  studentId: string;
  classId: string;
  sectionId?: string | null;
  programId?: string | null;
}

export interface UpdateEnrollmentInput {
  programId?: string | null;
  classId?: string;
  sectionId?: string | null;
  status?: EnrollmentStatus;
}

export interface ChangeEnrollmentInput {
  academicSessionId: string;
  termId: string;
  programId?: string | null;
  classId: string;
  sectionId?: string | null;
}


export interface BulkEnrollStudentsInput {
  sourceTermId: string;
  classId: string;
  selectAll?: boolean;
  studentIds?: string[];
}

export interface BulkEnrollStudentsResult {
  selectedCount: number;
  createdCount: number;
  skippedCount: number;
  skippedStudentIds: string[];
  enrollments: Enrollment[];
  class: { id: string; name: string; code: string };
  sourcePeriod: { id: string; name: string };
  targetPeriod: { id: string; name: string };
  academicSession: { id: string; name: string };
}

export interface EnrollmentListQuery {
  studentId?: string;
  academicSessionId?: string;
  termId?: string;
  programId?: string;
  classId?: string;
  sectionId?: string;
  status?: EnrollmentStatus;
  includeCompleted?: boolean;
  page?: number;
  limit?: number;
}

export interface AcademicContextSummary {
  academicSessionId: string;
  academicSessionName: string;
  termId: string;
  termName: string;
  campusId: string | null;
}

export interface PaginatedEnrollments {
  enrollments: Enrollment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  /** Returned by the backend resolver for the filters' academic period. */
  academicContext: AcademicContextSummary;
}

/**
 * The backend resolves the current session and term. Do not send a
 * session/term from the browser when creating a normal placement.
 */
export async function getEnrollments(
  query: EnrollmentListQuery = {},
): Promise<PaginatedEnrollments> {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const queryString = params.toString();

  // Matches the authenticated backend enrollment router:
  // GET /api/v1/enrollments
  const response = await api<ApiResponse<PaginatedEnrollments>>(
    `/enrollments${queryString ? `?${queryString}` : ""}`,
  );

  return response.data;
}

export async function getEnrollment(
  enrollmentId: string,
): Promise<Enrollment> {
  const response = await api<ApiResponse<Enrollment>>(
    `/enrollments/${enrollmentId}`,
  );

  return response.data;
}

export async function createEnrollment(
  input: CreateEnrollmentInput,
): Promise<Enrollment> {
  const response = await api<ApiResponse<Enrollment>>(
    "/enrollments",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );

  return response.data;
}

export async function updateEnrollment(
  enrollmentId: string,
  input: UpdateEnrollmentInput,
): Promise<Enrollment> {
  const response = await api<ApiResponse<Enrollment>>(
    `/enrollments/${enrollmentId}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );

  return response.data;
}

export async function changeEnrollment(
  enrollmentId: string,
  input: ChangeEnrollmentInput,
): Promise<Enrollment> {
  const response = await api<ApiResponse<Enrollment>>(
    `/enrollments/${enrollmentId}/change-placement`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );

  return response.data;
}

export async function deactivateEnrollment(
  enrollmentId: string,
): Promise<Enrollment> {
  const response = await api<ApiResponse<Enrollment>>(
    `/enrollments/${enrollmentId}/deactivate`,
    { method: "PATCH" },
  );

  return response.data;
}


export async function bulkEnrollStudents(
  input: BulkEnrollStudentsInput,
): Promise<BulkEnrollStudentsResult> {
  const response = await api<ApiResponse<BulkEnrollStudentsResult>>(
    "/enrollments/bulk",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );

  return response.data;
}
