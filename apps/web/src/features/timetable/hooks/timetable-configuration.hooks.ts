import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  activateTimetableConfiguration,
  createTimetableBreak,
  createTimetableConfiguration,
  createTimetablePeriod,
  deactivateTimetableConfiguration,
  deactivateTimetablePeriod,
  deleteTimetableBreak,
  generateTimetablePeriods,
  getTimetableConfigurationById,
  getTimetableConfigurations,
  reactivateTimetablePeriod,
  updateTimetableBreak,
  updateTimetableConfiguration,
  updateTimetablePeriod,
} from "../api/timetable-configuration.api";
import type {
  CreateTimetableBreakInput,
  CreateTimetableConfigurationInput,
  CreateTimetablePeriodInput,
  TimetableConfigurationListQuery,
  UpdateTimetableBreakInput,
  UpdateTimetableConfigurationInput,
  UpdateTimetablePeriodInput,
} from "../types/timetable-configuration.types";

export const timetableConfigurationKeys = {
  all: ["timetable-configurations"] as const,
  lists: () => [...timetableConfigurationKeys.all, "list"] as const,
  list: (query: TimetableConfigurationListQuery) => [...timetableConfigurationKeys.lists(), query] as const,
  details: () => [...timetableConfigurationKeys.all, "detail"] as const,
  detail: (id: string) => [...timetableConfigurationKeys.details(), id] as const,
};

function invalidateConfigurations(queryClient: ReturnType<typeof useQueryClient>, id?: string) {
  const tasks = [queryClient.invalidateQueries({ queryKey: timetableConfigurationKeys.all })];
  if (id) tasks.push(queryClient.invalidateQueries({ queryKey: timetableConfigurationKeys.detail(id) }));
  return Promise.all(tasks);
}

function showMutationError(error: unknown, fallback: string) {
  toast.error(error instanceof Error ? error.message : fallback);
}

export function useTimetableConfigurations(query: TimetableConfigurationListQuery) {
  return useQuery({
    queryKey: timetableConfigurationKeys.list(query),
    queryFn: async () => (await getTimetableConfigurations(query)).data,
    staleTime: 30_000,
    placeholderData: (previousData) => previousData,
  });
}

export function useTimetableConfigurationById(id: string) {
  return useQuery({
    queryKey: timetableConfigurationKeys.detail(id),
    queryFn: async () => (await getTimetableConfigurationById(id)).data,
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}

export function useCreateTimetableConfiguration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTimetableConfigurationInput) => createTimetableConfiguration(input),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient);
      toast.success(response.message || "Timetable configuration created successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to create timetable configuration."),
  });
}

export function useUpdateTimetableConfiguration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTimetableConfigurationInput }) => updateTimetableConfiguration(id, input),
    onSuccess: async (response, variables) => {
      await invalidateConfigurations(queryClient, variables.id);
      toast.success(response.message || "Timetable configuration updated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to update timetable configuration."),
  });
}

export function useActivateTimetableConfiguration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: activateTimetableConfiguration,
    onSuccess: async (response, id) => {
      await invalidateConfigurations(queryClient, id);
      toast.success(response.message || "Timetable configuration activated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to activate timetable configuration."),
  });
}

export function useDeactivateTimetableConfiguration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deactivateTimetableConfiguration,
    onSuccess: async (response, id) => {
      await invalidateConfigurations(queryClient, id);
      toast.success(response.message || "Timetable configuration deactivated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to deactivate timetable configuration."),
  });
}

export function useCreateTimetablePeriod(configurationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTimetablePeriodInput) => createTimetablePeriod(configurationId, input),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient, configurationId);
      toast.success(response.message || "Timetable period created successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to create timetable period."),
  });
}

export function useUpdateTimetablePeriod(configurationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ periodId, input }: { periodId: string; input: UpdateTimetablePeriodInput }) => updateTimetablePeriod(configurationId, periodId, input),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient, configurationId);
      toast.success(response.message || "Timetable period updated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to update timetable period."),
  });
}

export function useDeactivateTimetablePeriod(configurationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (periodId: string) => deactivateTimetablePeriod(configurationId, periodId),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient, configurationId);
      toast.success(response.message || "Timetable period deactivated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to deactivate timetable period."),
  });
}

export function useReactivateTimetablePeriod(configurationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (periodId: string) => reactivateTimetablePeriod(configurationId, periodId),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient, configurationId);
      toast.success(response.message || "Timetable period reactivated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to reactivate timetable period."),
  });
}

export function useGenerateTimetablePeriods(configurationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => generateTimetablePeriods(configurationId),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient, configurationId);
      toast.success(response.message || "Timetable periods generated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to generate timetable periods."),
  });
}

export function useCreateTimetableBreak(configurationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTimetableBreakInput) => createTimetableBreak(configurationId, input),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient, configurationId);
      toast.success(response.message || "Timetable break created successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to create timetable break."),
  });
}

export function useUpdateTimetableBreak(configurationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ breakId, input }: { breakId: string; input: UpdateTimetableBreakInput }) => updateTimetableBreak(configurationId, breakId, input),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient, configurationId);
      toast.success(response.message || "Timetable break updated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to update timetable break."),
  });
}

export function useDeleteTimetableBreak(configurationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (breakId: string) => deleteTimetableBreak(configurationId, breakId),
    onSuccess: async (response) => {
      await invalidateConfigurations(queryClient, configurationId);
      toast.success(response.message || "Timetable break removed successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to remove timetable break."),
  });
}
