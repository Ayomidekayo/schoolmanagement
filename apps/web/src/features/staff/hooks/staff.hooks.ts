// src/features/staff/hooks/staff.hooks.ts

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  createStaff,
  deleteStaff,
  getStaff,
  getStaffById,
  updateStaff,
} from "../api/staff.api";

import type {
  CreateStaffInput,
  StaffListQuery,
  UpdateStaffInput,
} from "../types/staff.types";

export const staffKeys = {
  all: ["staff"] as const,

  lists: () =>
    [...staffKeys.all, "list"] as const,

  list: (query: StaffListQuery) =>
    [...staffKeys.lists(), query] as const,

  details: () =>
    [...staffKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...staffKeys.details(), id] as const,
};

export function useStaff(
  query: StaffListQuery = {},
) {
  return useQuery({
    queryKey: staffKeys.list(query),

    queryFn: async () => {
      const response = await getStaff(query);

      return response.data;
    },

    placeholderData: (previousData) =>
      previousData,
  });
}

export function useStaffById(id: string) {
  return useQuery({
    queryKey: staffKeys.detail(id),

    queryFn: async () => {
      const response = await getStaffById(id);

      return response.data;
    },

    enabled: Boolean(id),
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      input: CreateStaffInput,
    ) => createStaff(input),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.all,
      });

      toast.success(
        response.message ||
          "Staff created successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create staff.",
      );
    },
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateStaffInput;
    }) =>
      updateStaff(id, input),

    onSuccess: (
      response,
      variables,
    ) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: staffKeys.detail(
          variables.id,
        ),
      });

      toast.success(
        response.message ||
          "Staff updated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update staff.",
      );
    },
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      deleteStaff(id),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: staffKeys.all,
      });

      toast.success(
        response.message ||
          "Staff removed successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete staff.",
      );
    },
  });
}