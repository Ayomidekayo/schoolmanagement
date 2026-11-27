import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createAcademicClassSubject,
  deactivateAcademicClassSubject,
  getAcademicClassSubjectById,
  getAcademicClassSubjects,
  reactivateAcademicClassSubject,
  updateAcademicClassSubject,
} from "../api/academic-class-subject.api";

import type {
  AcademicClassSubjectListQuery,
  CreateAcademicClassSubjectInput,
  UpdateAcademicClassSubjectInput,
} from "../types/academic-class-subject.types";

import { toast } from "sonner";

export const academicClassSubjectKeys = {
  all: ["academic-class-subjects"] as const,

  lists: () =>
    [
      ...academicClassSubjectKeys.all,
      "list",
    ] as const,

  list: (
    query: AcademicClassSubjectListQuery,
  ) =>
    [
      ...academicClassSubjectKeys.lists(),
      query,
    ] as const,

  details: () =>
    [
      ...academicClassSubjectKeys.all,
      "detail",
    ] as const,

  detail: (id: string) =>
    [
      ...academicClassSubjectKeys.details(),
      id,
    ] as const,
};

/**
 * ============================================================
 * LIST
 * ============================================================
 */

export function useAcademicClassSubjects(
  query: AcademicClassSubjectListQuery = {},
) {
  return useQuery({
    queryKey:
      academicClassSubjectKeys.list(query),

    queryFn: () =>
      getAcademicClassSubjects(query),

    staleTime: 30_000,

    placeholderData: (previousData) =>
      previousData,
  });
}

/**
 * ============================================================
 * DETAIL
 * ============================================================
 */

export function useAcademicClassSubject(
  id: string,
) {
  return useQuery({
    queryKey:
      academicClassSubjectKeys.detail(id),

    queryFn: () =>
      getAcademicClassSubjectById(id),

    enabled: Boolean(id),

    staleTime: 30_000,
  });
}

/**
 * ============================================================
 * CREATE
 * ============================================================
 */

export function useCreateAcademicClassSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      data: CreateAcademicClassSubjectInput,
    ) =>
      createAcademicClassSubject(data),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey:
          academicClassSubjectKeys.all,
      });

      toast.success(
        response.message ||
          "Subject assigned successfully",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to assign subject",
      );
    },
  });
}

/**
 * ============================================================
 * UPDATE
 * ============================================================
 */

export function useUpdateAcademicClassSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateAcademicClassSubjectInput;
    }) =>
      updateAcademicClassSubject(
        id,
        data,
      ),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey:
          academicClassSubjectKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey:
          academicClassSubjectKeys.detail(
            variables.id,
          ),
      });

      toast.success(
        response.message ||
          "Subject assignment updated successfully",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update subject assignment",
      );
    },
  });
}

/**
 * ============================================================
 * DEACTIVATE
 * ============================================================
 */

export function useDeactivateAcademicClassSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn:
      deactivateAcademicClassSubject,

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey:
          academicClassSubjectKeys.all,
      });

      toast.success(
        response.message ||
          "Subject assignment deactivated successfully",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to deactivate subject assignment",
      );
    },
  });
}

/**
 * ============================================================
 * REACTIVATE
 * ============================================================
 */

export function useReactivateAcademicClassSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn:
      reactivateAcademicClassSubject,

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey:
          academicClassSubjectKeys.all,
      });

      toast.success(
        response.message ||
          "Subject assignment reactivated successfully",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to reactivate subject assignment",
      );
    },
  });
}