// import { api } from "../../../lib/api";

// export interface ApiResponse<T> {
//   success: boolean;
//   message?: string;
//   data: T;
// }

// export type EnrollmentStatus =
//   | "ACTIVE"
//   | "COMPLETED"
//   | "TRANSFERRED"
//   | "WITHDRAWN";

// export interface Enrollment {
//   id: string;

//   studentId: string;
//   academicSessionId: string;
//   termId?: string | null;
//   classId: string;
//   sectionId: string;

//   status: EnrollmentStatus;

//   enrolledAt: string;
//   completedAt?: string | null;

//   student?: {
//     id: string;
//     admissionNumber: string;
//     firstName: string;
//     middleName?: string | null;
//     lastName: string;
//     profilePhotoUrl?: string | null;
//   };

//   academicSession?: {
//     id: string;
//     name: string;
//   };

//   term?: {
//     id: string;
//     name: string;
//   } | null;

//   class?: {
//     id: string;
//     name: string;
//   };

//   section?: {
//     id: string;
//     name: string;
//     code?: string;
//   };
// }

// export interface CreateEnrollmentInput {
//   studentId: string;
//   academicSessionId: string;
//   termId?: string | null;
//   classId: string;
//   sectionId: string;
//   programId: string |null
// }

// export interface UpdateEnrollmentInput {
//   termId?: string | null;
//   classId?: string;
//   sectionId?: string;
//   status?: EnrollmentStatus;
// }

// export interface EnrollmentListQuery {
//   studentId?: string;
//   academicSessionId?: string;
//   termId?: string;
//   classId?: string;
//   sectionId?: string;
//   status?: EnrollmentStatus;
//   page?: number;
//   limit?: number;
// }

// export interface PaginatedEnrollments {
//   enrollments: Enrollment[];
//   total: number;
//   page: number;
//   limit: number;
//   totalPages: number;
// }

// export async function getEnrollments(
//   query: EnrollmentListQuery = {},
// ): Promise<PaginatedEnrollments> {
//   const params = new URLSearchParams();

//   Object.entries(query).forEach(([key, value]) => {
//     if (
//       value !== undefined &&
//       value !== null &&
//       value !== ""
//     ) {
//       params.set(key, String(value));
//     }
//   });

//   const queryString = params.toString();

//   const response = await api<ApiResponse<PaginatedEnrollments>>(
//     `/students/enrollments${queryString ? `?${queryString}` : ""}`,
//   );

//   return response.data;
// }

// export async function getEnrollment(
//   enrollmentId: string,
// ): Promise<Enrollment> {
//   const response = await api<ApiResponse<Enrollment>>(
//     `/students/enrollments/${enrollmentId}`,
//   );

//   return response.data;
// }

// export async function createEnrollment(
//   input: CreateEnrollmentInput,
// ): Promise<Enrollment> {
//   const response = await api<ApiResponse<Enrollment>>(
//     "/students/enrollments",
//     {
//       method: "POST",
//       body: JSON.stringify(input),
//     },
//   );

//   return response.data;
// }

// export async function updateEnrollment(
//   enrollmentId: string,
//   input: UpdateEnrollmentInput,
// ): Promise<Enrollment> {
//   const response = await api<ApiResponse<Enrollment>>(
//     `/students/enrollments/${enrollmentId}`,
//     {
//       method: "PATCH",
//       body: JSON.stringify(input),
//     },
//   );

//   return response.data;
// }

// export async function deactivateEnrollment(
//   enrollmentId: string,
// ): Promise<Enrollment> {
//   const response = await api<ApiResponse<Enrollment>>(
//     `/students/enrollments/${enrollmentId}/deactivate`,
//     {
//       method: "PATCH",
//     },
//   );

//   return response.data;
// }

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
  sectionId: string;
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
  };
}

export interface CreateEnrollmentInput {
  studentId: string;
  classId: string;
  sectionId: string;
  programId?: string | null;
}

export interface UpdateEnrollmentInput {
  programId?: string | null;
  classId?: string;
  sectionId?: string;
  status?: EnrollmentStatus;
}

export interface ChangeEnrollmentInput {
  academicSessionId: string;
  termId: string;
  programId?: string | null;
  classId: string;
  sectionId: string;
}

export interface EnrollmentListQuery {
  studentId?: string;
  academicSessionId?: string;
  termId?: string;
  programId?: string;
  classId?: string;
  sectionId?: string;
  status?: EnrollmentStatus;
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
    `/students/enrollments${queryString ? `?${queryString}` : ""}`,
  );

  return response.data;
}

export async function getEnrollment(
  enrollmentId: string,
): Promise<Enrollment> {
  const response = await api<ApiResponse<Enrollment>>(
    `/students/enrollments/${enrollmentId}`,
  );

  return response.data;
}

export async function createEnrollment(
  input: CreateEnrollmentInput,
): Promise<Enrollment> {
  const response = await api<ApiResponse<Enrollment>>(
    "/students/enrollments",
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
    `/students/enrollments/${enrollmentId}`,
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
    `students/enrollments/${enrollmentId}/change-placement`,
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
    `/students/enrollments/${enrollmentId}/deactivate`,
    { method: "PATCH" },
  );

  return response.data;
}
