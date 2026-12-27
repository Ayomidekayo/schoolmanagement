
// import {
//   useMutation,
//   useQuery,
//   useQueryClient,
// } from "@tanstack/react-query";

// import {
//   completeSchoolOnboarding,
//   getAcademicTemplateByCode,
//   getAcademicTemplates,
//   skipSchoolOnboarding,
// } from "../api/onboarding.api";

// import type {
//   AcademicTemplateFilters,
//   CompleteSchoolOnboardingInput,
// } from "../types/onboarding.types";

// export const onboardingKeys = {
//   all: ["onboarding"] as const,

//   templates: (
//     filters: AcademicTemplateFilters = {},
//   ) =>
//     [
//       ...onboardingKeys.all,
//       "templates",
//       {
//         schoolType: filters.schoolType ?? null,
//         educationSystem: filters.educationSystem ?? null,
//       },
//     ] as const,

//   template: (code: string) =>
//     [
//       ...onboardingKeys.all,
//       "template",
//       code,
//     ] as const,
// };

// /**
//  * Fetch templates matching the selected school profile.
//  */
// export function useAcademicTemplates(
//   filters: AcademicTemplateFilters = {},
// ) {
//   const hasCompleteFilters =
//     Boolean(filters.schoolType && filters.educationSystem);

//   return useQuery({
//     queryKey: onboardingKeys.templates(filters),
//     queryFn: () => getAcademicTemplates(filters),
//     enabled: hasCompleteFilters,
//     staleTime: 5 * 60 * 1000,
//   });
// }

// /**
//  * Fetch a single template by code.
//  */
// export function useAcademicTemplate(
//   code: string | undefined,
// ) {
//   return useQuery({
//     queryKey: onboardingKeys.template(code ?? ""),
//     queryFn: () => getAcademicTemplateByCode(code!),
//     enabled: Boolean(code),
//     staleTime: 5 * 60 * 1000,
//   });
// }

// /**
//  * Complete school onboarding.
//  *
//  * Refresh cached configuration so DashboardRedirect
//  * receives the latest onboardingCompleted status.
//  */
// export function useCompleteSchoolOnboarding() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (
//       input: CompleteSchoolOnboardingInput,
//     ) => completeSchoolOnboarding(input),

//     onSuccess: async () => {
//       await queryClient.invalidateQueries();
//     },
//   });
// }

// /**
//  * Skip school onboarding.
//  */
// export function useSkipSchoolOnboarding() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: skipSchoolOnboarding,

//     onSuccess: async () => {
//       await queryClient.invalidateQueries();
//     },
//   });
// }
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  completeSchoolOnboarding,
  getAcademicTemplateByCode,
  getAcademicTemplates,
  getSchoolOnboardingSummary,
  skipSchoolOnboarding,
} from "../api/onboarding.api";

import type {
  AcademicTemplateFilters,
  CompleteSchoolOnboardingInput,
} from "../types/onboarding.types";

export const onboardingKeys = {
  all: ["onboarding"] as const,

  templates: (filters: AcademicTemplateFilters = {}) =>
    [
      ...onboardingKeys.all,
      "templates",
      {
        schoolType: filters.schoolType ?? null,
        educationSystem: filters.educationSystem ?? null,
      },
    ] as const,

  template: (code: string) =>
    [...onboardingKeys.all, "template", code] as const,

  summary: () => [...onboardingKeys.all, "summary"] as const,
};

/** Fetch templates matching the selected school profile. */
export function useAcademicTemplates(filters: AcademicTemplateFilters = {}) {
  const hasCompleteFilters = Boolean(
    filters.schoolType && filters.educationSystem,
  );

  return useQuery({
    queryKey: onboardingKeys.templates(filters),
    queryFn: () => getAcademicTemplates(filters),
    enabled: hasCompleteFilters,
    staleTime: 5 * 60 * 1000,
  });
}

/** Fetch a single template by code. */
export function useAcademicTemplate(code: string | undefined) {
  return useQuery({
    queryKey: onboardingKeys.template(code ?? ""),
    queryFn: () => getAcademicTemplateByCode(code!),
    enabled: Boolean(code),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Loads the saved school setup. The response is used for both redirect
 * decisions and the read-only onboarding review screen.
 */
export function useSchoolOnboardingSummary() {
  return useQuery({
    queryKey: onboardingKeys.summary(),
    queryFn: getSchoolOnboardingSummary,
    staleTime: 30 * 1000,
    refetchOnMount: "always",
  });
}

/**
 * Complete school onboarding and refresh the saved setup snapshot as well as
 * the configuration consumed by DashboardRedirect.
 */
export function useCompleteSchoolOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CompleteSchoolOnboardingInput) =>
      completeSchoolOnboarding(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries();
    },
  });
}

/** Skip school onboarding. */
export function useSkipSchoolOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: skipSchoolOnboarding,

    onSuccess: async () => {
      await queryClient.invalidateQueries();
    },
  });
}
