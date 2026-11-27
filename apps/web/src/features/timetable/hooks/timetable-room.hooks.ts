import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createRoomAvailability,
  createTimetableRoom,
  deleteRoomAvailability,
  getTimetableRoom,
  getTimetableRooms,
  updateRoomAvailability,
  updateTimetableRoom,
} from "../api/timetable-room.api";
import type {
  CreateRoomAvailabilityInput,
  CreateTimetableRoomInput,
  TimetableRoomListQuery,
  UpdateRoomAvailabilityInput,
  UpdateTimetableRoomInput,
} from "../types/timetable-room.types";

export const timetableRoomKeys = {
  all: ["timetable-rooms"] as const,
  lists: () => [...timetableRoomKeys.all, "list"] as const,
  list: (query: TimetableRoomListQuery) => [...timetableRoomKeys.lists(), query] as const,
  details: () => [...timetableRoomKeys.all, "detail"] as const,
  detail: (id: string) => [...timetableRoomKeys.details(), id] as const,
};

function invalidateRooms(queryClient: ReturnType<typeof useQueryClient>, roomId?: string) {
  const tasks = [queryClient.invalidateQueries({ queryKey: timetableRoomKeys.all })];
  if (roomId) tasks.push(queryClient.invalidateQueries({ queryKey: timetableRoomKeys.detail(roomId) }));
  return Promise.all(tasks);
}

function showMutationError(error: unknown, fallback: string) {
  toast.error(error instanceof Error ? error.message : fallback);
}

export function useTimetableRooms(query: TimetableRoomListQuery) {
  return useQuery({
    queryKey: timetableRoomKeys.list(query),
    queryFn: async () => (await getTimetableRooms(query)).data,
    staleTime: 30_000,
    placeholderData: (previousData) => previousData,
  });
}

export function useTimetableRoom(roomId: string) {
  return useQuery({
    queryKey: timetableRoomKeys.detail(roomId),
    queryFn: async () => (await getTimetableRoom(roomId)).data,
    enabled: Boolean(roomId),
    staleTime: 15_000,
  });
}

export function useCreateTimetableRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTimetableRoomInput) => createTimetableRoom(input),
    onSuccess: async (response) => {
      await invalidateRooms(queryClient);
      toast.success(response.message || "Room created successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to create room."),
  });
}

export function useUpdateTimetableRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roomId, input }: { roomId: string; input: UpdateTimetableRoomInput }) =>
      updateTimetableRoom(roomId, input),
    onSuccess: async (response, variables) => {
      await invalidateRooms(queryClient, variables.roomId);
      toast.success(response.message || "Room updated successfully.");
    },
    onError: (error) => showMutationError(error, "Unable to update room."),
  });
}

export function useCreateRoomAvailability(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRoomAvailabilityInput) => createRoomAvailability(roomId, input),
    onSuccess: async (response) => {
      await invalidateRooms(queryClient, roomId);
      toast.success(response.message || "Unavailable window added.");
    },
    onError: (error) => showMutationError(error, "Unable to add unavailable window."),
  });
}

export function useUpdateRoomAvailability(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ availabilityId, input }: { availabilityId: string; input: UpdateRoomAvailabilityInput }) =>
      updateRoomAvailability(roomId, availabilityId, input),
    onSuccess: async (response) => {
      await invalidateRooms(queryClient, roomId);
      toast.success(response.message || "Room availability updated.");
    },
    onError: (error) => showMutationError(error, "Unable to update room availability."),
  });
}

export function useDeleteRoomAvailability(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (availabilityId: string) => deleteRoomAvailability(roomId, availabilityId),
    onSuccess: async (response) => {
      await invalidateRooms(queryClient, roomId);
      toast.success(response.message || "Unavailable window removed.");
    },
    onError: (error) => showMutationError(error, "Unable to remove unavailable window."),
  });
}
