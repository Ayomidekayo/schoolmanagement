// import { api } from "../../../lib/api";

// import type {
//   AcademicTemplate,
//   AcademicTemplateFilters,
//   CompleteSchoolOnboardingInput,
//   CompleteSchoolOnboardingResponse,
// } from "../types/onboarding.types";

// interface ApiResponse<T> {
//   success: boolean;
//   message?: string;
//   data: T;
// }

// /**
//  * Fetch academic templates using school profile filters.
//  */
// export async function getAcademicTemplates(
//   filters: AcademicTemplateFilters = {},
// ) {
//   const params = new URLSearchParams();

//   if (filters.schoolType) {
//     params.set("schoolType", filters.schoolType);
//   }

//   if (filters.educationSystem) {
//     params.set("educationSystem", filters.educationSystem);
//   }

//   const query = params.toString();

//   const endpoint = query
//     ? `/academic-templates?${query}`
//     : "/academic-templates";

//   const response = await api<ApiResponse<AcademicTemplate[]>>(
//     endpoint,
//     {
//       method: "GET",
//       auth: false,
//     },
//   );

//   return response.data;
// }

// /**
//  * Fetch one academic template by code.
//  */
// export async function getAcademicTemplateByCode(
//   code: string,
// ) {
//   const response = await api<ApiResponse<AcademicTemplate>>(
//     `/academic-templates/${encodeURIComponent(code)}`,
//     {
//       method: "GET",
//       auth: false,
//     },
//   );

//   return response.data;
// }

// /**
//  * Complete school onboarding.
//  */
// export async function completeSchoolOnboarding(
//   input: CompleteSchoolOnboardingInput,
// ) {
//   const response = await api<
//     ApiResponse<CompleteSchoolOnboardingResponse>
//   >(
//     "/schools/onboarding/complete",
//     {
//       method: "POST",
//       body: JSON.stringify(input),
//       auth: true,
//     },
//   );

//   return response.data;
// }




// export async function skipSchoolOnboarding() {
//   const response = await api<ApiResponse<unknown>>(
//     "/schools/onboarding/skip",
//     {
//       method: "POST",
//       auth: true,
//     },
//   );

//   return response.data;
// }
import { api } from "../../../lib/api";

import type {
  AcademicTemplate,
  AcademicTemplateFilters,
  CompleteSchoolOnboardingInput,
  CompleteSchoolOnboardingResponse,
} from "../types/onboarding.types";
import type { SchoolOnboardingSummary } from "../types/onboarding-summary.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/**
 * Fetch academic templates using school profile filters.
 */
export async function getAcademicTemplates(
  filters: AcademicTemplateFilters = {},
) {
  const params = new URLSearchParams();

  if (filters.schoolType) {
    params.set("schoolType", filters.schoolType);
  }

  if (filters.educationSystem) {
    params.set("educationSystem", filters.educationSystem);
  }

  const query = params.toString();
  const endpoint = query
    ? `/academic-templates?${query}`
    : "/academic-templates";

  const response = await api<ApiResponse<AcademicTemplate[]>>(endpoint, {
    method: "GET",
    auth: false,
  });

  return response.data;
}

/**
 * Fetch one academic template by code.
 */
export async function getAcademicTemplateByCode(code: string) {
  const response = await api<ApiResponse<AcademicTemplate>>(
    `/academic-templates/${encodeURIComponent(code)}`,
    {
      method: "GET",
      auth: false,
    },
  );

  return response.data;
}

/**
 * Fetch the authenticated school's persisted onboarding snapshot.
 * This must return school-owned rows, not the mutable global template.
 */
export async function getSchoolOnboardingSummary() {
  const response = await api<ApiResponse<SchoolOnboardingSummary>>(
    "/schools/onboarding/summary",
    {
      method: "GET",
      auth: true,
    },
  );

  return response.data;
}

/**
 * Complete school onboarding.
 */
export async function completeSchoolOnboarding(
  input: CompleteSchoolOnboardingInput,
) {
  const response = await api<ApiResponse<CompleteSchoolOnboardingResponse>>(
    "/schools/onboarding/complete",
    {
      method: "POST",
      body: JSON.stringify(input),
      auth: true,
    },
  );

  return response.data;
}

export async function skipSchoolOnboarding() {
  const response = await api<ApiResponse<unknown>>(
    "/schools/onboarding/skip",
    {
      method: "POST",
      auth: true,
    },
  );

  return response.data;
}
