
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  activateGradingConfiguration,
  archiveGradingConfiguration,
  createGradingConfiguration,
  getApplicableGradingConfiguration,
  getGradingConfigurationById,
  getGradingConfigurations,
  updateGradingConfiguration,
} from "../api/grading-configurations.api";

import type {
  ApplicableGradingConfigurationParams,
  CreateGradingConfigurationInput,
  GradingConfiguration,
  GradingConfigurationFilters,
  UpdateGradingConfigurationInput,
} from "../types/grading-configurations.types";

/*
 * ============================================================
 * QUERY KEYS
 * ============================================================
 */

export const gradingConfigurationKeys = {
  all: ["grading-configurations"] as const,

  lists: () =>
    [...gradingConfigurationKeys.all, "list"] as const,

  list: (filters: GradingConfigurationFilters) =>
    [...gradingConfigurationKeys.lists(), filters] as const,

  details: () =>
    [...gradingConfigurationKeys.all, "detail"] as const,

  detail: (configurationId: string) =>
    [
      ...gradingConfigurationKeys.details(),
      configurationId,
    ] as const,

  applicables: () =>
    [...gradingConfigurationKeys.all, "applicable"] as const,

  applicable: (
    params: ApplicableGradingConfigurationParams,
  ) =>
    [
      ...gradingConfigurationKeys.applicables(),
      params,
    ] as const,
};

/*
 * ============================================================
 * CACHE INVALIDATION
 * ============================================================
 */

async function invalidateGradingConfigurationQueries(
  configurationId?: string,
) {
  const queryClient = useQueryClient;

  // This function is not a React hook.
  // Cache invalidation is performed by the caller.
  void queryClient;
  void configurationId;
}




import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  activateGradingConfiguration,
  archiveGradingConfiguration,
  createGradingConfiguration,
  getApplicableGradingConfiguration,
  getGradingConfigurationById,
  getGradingConfigurations,
  updateGradingConfiguration,
} from "../api/grading-configurations.api";

import type {
  ApplicableGradingConfigurationParams,
  CreateGradingConfigurationInput,
  GradingConfiguration,
  GradingConfigurationFilters,
  UpdateGradingConfigurationInput,
} from "../types/grading-configurations.types";

/*
 * ============================================================
 * QUERY KEYS
 * ============================================================
 */

export const gradingConfigurationKeys = {
  all: ["grading-configurations"] as const,

  lists: () =>
    [...gradingConfigurationKeys.all, "list"] as const,

  list: (filters: GradingConfigurationFilters) =>
    [...gradingConfigurationKeys.lists(), filters] as const,

  details: () =>
    [...gradingConfigurationKeys.all, "detail"] as const,

  detail: (configurationId: string) =>
    [
      ...gradingConfigurationKeys.details(),
      configurationId,
    ] as const,

  applicables: () =>
    [...gradingConfigurationKeys.all, "applicable"] as const,

  applicable: (
    params: ApplicableGradingConfigurationParams,
  ) =>
    [
      ...gradingConfigurationKeys.applicables(),
      params,
    ] as const,
};

/*
 * ============================================================
 * CACHE INVALIDATION
 * ============================================================
 */

function useInvalidateGradingConfigurations() {
  const queryClient = useQueryClient();

  return async (configurationId?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: gradingConfigurationKeys.lists(),
      }),

      queryClient.invalidateQueries({
        queryKey: gradingConfigurationKeys.applicables(),
      }),

      ...(configurationId
        ? [
            queryClient.invalidateQueries({
              queryKey:
                gradingConfigurationKeys.detail(
                  configurationId,
                ),
            }),
          ]
        : []),
    ]);
  };
}

/*
 * ============================================================
 * LIST GRADING CONFIGURATIONS
 * GET /grading-configurations
 * ============================================================
 */

export function useGradingConfigurations(
  filters: GradingConfigurationFilters = {},
  enabled = true,
) {
  const normalizedFilters: GradingConfigurationFilters = {
    page: 1,
    pageSize: 20,
    ...filters,
  };

  return useQuery({
    queryKey:
      gradingConfigurationKeys.list(normalizedFilters),

    queryFn: () =>
      getGradingConfigurations(normalizedFilters),

    enabled,

    staleTime: 60 * 1000,
  });
}

/*
 * ============================================================
 * GET CONFIGURATION DETAILS
 * GET /grading-configurations/:configurationId
 * ============================================================
 */

export function useGradingConfiguration(
  configurationId?: string,
) {
  return useQuery({
    queryKey:
      gradingConfigurationKeys.detail(
        configurationId ?? "",
      ),

    queryFn: () =>
      getGradingConfigurationById(configurationId!),

    enabled: Boolean(configurationId),

    staleTime: 60 * 1000,
  });
}

/*
 * ============================================================
 * GET APPLICABLE CONFIGURATION
 * GET /grading-configurations/applicable
 * ============================================================
 *
 * A term-specific active configuration takes priority.
 * A session-wide active configuration is the fallback.
 */

export function useApplicableGradingConfiguration(
  params: ApplicableGradingConfigurationParams,
  enabled = true,
) {
  return useQuery({
    queryKey:
      gradingConfigurationKeys.applicable(params),

    queryFn: () =>
      getApplicableGradingConfiguration(params),

    enabled:
      enabled &&
      Boolean(params.academicSessionId),

    staleTime: 60 * 1000,
  });
}

/*
 * ============================================================
 * CREATE CONFIGURATION
 * POST /grading-configurations
 * ============================================================
 */

export function useCreateGradingConfiguration() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateGradingConfigurations();

  return useMutation({
    mutationFn: (
      input: CreateGradingConfigurationInput,
    ) => createGradingConfiguration(input),

    onSuccess: async (configuration) => {
      queryClient.setQueryData(
        gradingConfigurationKeys.detail(
          configuration.id,
        ),
        configuration,
      );

      await invalidate();
    },
  });
}

/*
 * ============================================================
 * UPDATE CONFIGURATION
 * PATCH /grading-configurations/:configurationId
 * ============================================================
 */

interface UpdateGradingConfigurationVariables {
  configurationId: string;
  input: UpdateGradingConfigurationInput;
}

export function useUpdateGradingConfiguration() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateGradingConfigurations();

  return useMutation({
    mutationFn: ({
      configurationId,
      input,
    }: UpdateGradingConfigurationVariables) =>
      updateGradingConfiguration(
        configurationId,
        input,
      ),

    onSuccess: async (
      configuration,
      variables,
    ) => {
      queryClient.setQueryData(
        gradingConfigurationKeys.detail(
          variables.configurationId,
        ),
        configuration,
      );

      await invalidate(variables.configurationId);
    },
  });
}

/*
 * ============================================================
 * ACTIVATE CONFIGURATION
 * POST /:configurationId/activate
 * ============================================================
 */

export function useActivateGradingConfiguration() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateGradingConfigurations();

  return useMutation({
    mutationFn: (configurationId: string) =>
      activateGradingConfiguration(configurationId),

    onSuccess: async (configuration) => {
      queryClient.setQueryData(
        gradingConfigurationKeys.detail(
          configuration.id,
        ),
        configuration,
      );

      await invalidate(configuration.id);
    },
  });
}

/*
 * ============================================================
 * ARCHIVE CONFIGURATION
 * POST /:configurationId/archive
 * ============================================================
 */

export function useArchiveGradingConfiguration() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateGradingConfigurations();

  return useMutation({
    mutationFn: (configurationId: string) =>
      archiveGradingConfiguration(configurationId),

    onSuccess: async (configuration) => {
      queryClient.setQueryData(
        gradingConfigurationKeys.detail(
          configuration.id,
        ),
        configuration,
      );

      await invalidate(configuration.id);
    },
  });
}
