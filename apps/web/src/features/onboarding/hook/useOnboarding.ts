
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  completeSchoolOnboarding,
  getAcademicTemplateByCode,
  getAcademicTemplates,
  skipSchoolOnboarding,
} from "../api/onboarding.api";

import type {
  AcademicTemplateFilters,
  CompleteSchoolOnboardingInput,
} from "../types/onboarding.types";

export const onboardingKeys = {
  all: ["onboarding"] as const,

  templates: (
    filters: AcademicTemplateFilters = {},
  ) =>
    [
      ...onboardingKeys.all,
      "templates",
      {
        schoolType: filters.schoolType ?? null,
        educationSystem: filters.educationSystem ?? null,
      },
    ] as const,

  template: (code: string) =>
    [
      ...onboardingKeys.all,
      "template",
      code,
    ] as const,
};

/**
 * Fetch templates matching the selected school profile.
 */
export function useAcademicTemplates(
  filters: AcademicTemplateFilters = {},
) {
  const hasCompleteFilters =
    Boolean(filters.schoolType && filters.educationSystem);

  return useQuery({
    queryKey: onboardingKeys.templates(filters),
    queryFn: () => getAcademicTemplates(filters),
    enabled: hasCompleteFilters,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Fetch a single template by code.
 */
export function useAcademicTemplate(
  code: string | undefined,
) {
  return useQuery({
    queryKey: onboardingKeys.template(code ?? ""),
    queryFn: () => getAcademicTemplateByCode(code!),
    enabled: Boolean(code),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Complete school onboarding.
 *
 * Refresh cached configuration so DashboardRedirect
 * receives the latest onboardingCompleted status.
 */
export function useCompleteSchoolOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      input: CompleteSchoolOnboardingInput,
    ) => completeSchoolOnboarding(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries();
    },
  });
}

/**
 * Skip school onboarding.
 */
export function useSkipSchoolOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: skipSchoolOnboarding,

    onSuccess: async () => {
      await queryClient.invalidateQueries();
    },
  });
}
