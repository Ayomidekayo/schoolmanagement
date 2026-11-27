import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createTimetableEntry,
  createTimetableRevision,
  deleteTimetableEntry,
  getCurrentTimetable,
  getTimetable,
  getTimetableBuilderOptions,
  openTimetable,
  publishTimetable,
  updateTimetableEntry,
} from "../api/timetable-builder.api";
import type { OpenTimetableInput, SaveTimetableEntryInput, TimetableTargetInput } from "../types/timetable-builder.types";

export const timetableBuilderKeys = {
  all: ["timetable-builder"] as const,
  options: () => [...timetableBuilderKeys.all, "options"] as const,
  detail: (id: string) => [...timetableBuilderKeys.all, "detail", id] as const,
  current: (target: TimetableTargetInput) =>
  [...timetableBuilderKeys.all, "current", target] as const,
};

function mutationError(error: unknown, fallback: string) {
  toast.error(error instanceof Error ? error.message : fallback);
}

export function useTimetableBuilderOptions() {
  return useQuery({
    queryKey: timetableBuilderKeys.options(),
    queryFn: async () => (await getTimetableBuilderOptions()).data,
    staleTime: 60_000,
  });
}

export function useTimetable(scheduleId: string) {
  return useQuery({
    queryKey: timetableBuilderKeys.detail(scheduleId),
    queryFn: async () => (await getTimetable(scheduleId)).data,
    enabled: Boolean(scheduleId),
    staleTime: 15_000,
  });
}

export function useCurrentTimetable(
  target: TimetableTargetInput,
  enabled = true,
) {
  return useQuery({
    queryKey: timetableBuilderKeys.current(target),
    queryFn: async () => (await getCurrentTimetable(target)).data,
    enabled,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useCreateTimetableRevision() {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (scheduleId: string) => createTimetableRevision(scheduleId),
    onSuccess: async (response) => {
      client.setQueryData(
        timetableBuilderKeys.detail(response.data.id),
        response.data,
      );
      await client.invalidateQueries({
        queryKey: [...timetableBuilderKeys.all, "current"],
      });
      toast.success(
        response.message || "A new timetable draft version was created.",
      );
    },
    onError: (error) =>
      mutationError(error, "Unable to create a new timetable version."),
  });
}

export function useOpenTimetable() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: OpenTimetableInput) => openTimetable(input),
    onSuccess: async (response) => {
      await client.invalidateQueries({ queryKey: timetableBuilderKeys.all });
      toast.success(response.message || "Timetable opened successfully.");
    },
    onError: (error) => mutationError(error, "Unable to open this timetable."),
  });
}

export function useCreateTimetableEntry(scheduleId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveTimetableEntryInput) => createTimetableEntry(scheduleId, input),
    onSuccess: async (response) => {
      client.setQueryData(timetableBuilderKeys.detail(scheduleId), response.data);
      toast.success(response.message || "Timetable entry saved.");
    },
    onError: (error) => mutationError(error, "Unable to save this timetable entry."),
  });
}

export function useUpdateTimetableEntry(scheduleId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, input }: { entryId: string; input: Partial<SaveTimetableEntryInput> }) => updateTimetableEntry(scheduleId, entryId, input),
    onSuccess: async (response) => {
      client.setQueryData(timetableBuilderKeys.detail(scheduleId), response.data);
      toast.success(response.message || "Timetable entry updated.");
    },
    onError: (error) => mutationError(error, "Unable to update this timetable entry."),
  });
}

export function useDeleteTimetableEntry(scheduleId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (entryId: string) => deleteTimetableEntry(scheduleId, entryId),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: timetableBuilderKeys.detail(scheduleId) });
      toast.success("Timetable entry removed.");
    },
    onError: (error) => mutationError(error, "Unable to remove this timetable entry."),
  });
}

export function usePublishTimetable(scheduleId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => publishTimetable(scheduleId),
    onSuccess: async (response) => {
      client.setQueryData(timetableBuilderKeys.detail(scheduleId), response.data);
      toast.success(response.message || "Timetable published successfully.");
    },
    onError: (error) => mutationError(error, "Unable to publish this timetable."),
  });
}
