import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createAcademicSubject,
  deactivateAcademicSubject,
  getAcademicSubjectById,
  getAcademicSubjects,
  reactivateAcademicSubject,
  updateAcademicSubject,
} from "../api/academic-subject.api";

import type {
  AcademicSubjectListQuery,
  CreateAcademicSubjectInput,
  UpdateAcademicSubjectInput,
} from "../types/academic-subject.types";

export const academicSubjectKeys = {
  all: ["academic-subjects"] as const,

  lists: () =>
    [...academicSubjectKeys.all, "list"] as const,

  list: (query: AcademicSubjectListQuery) =>
    [...academicSubjectKeys.lists(), query] as const,

  details: () =>
    [...academicSubjectKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...academicSubjectKeys.details(), id] as const,
};

export function useAcademicSubjects(
  query: AcademicSubjectListQuery = {},
) {
  return useQuery({
    queryKey: academicSubjectKeys.list(query),

    queryFn: async () => {
      const response =
        await getAcademicSubjects(query);

      return response.data;
    },

    placeholderData: (previousData) =>
      previousData,

    staleTime: 30_000,
  });
}

export function useAcademicSubjectById(
  id: string,
) {
  return useQuery({
    queryKey: academicSubjectKeys.detail(id),

    queryFn: async () => {
      const response =
        await getAcademicSubjectById(id);

      return response.data;
    },

    enabled: Boolean(id),

    staleTime: 30_000,
  });
}

/* =========================================================
   CREATE
========================================================= */

export function useCreateAcademicSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      input: CreateAcademicSubjectInput,
    ) =>
      createAcademicSubject(input),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: academicSubjectKeys.all,
      });

      toast.success(
        response.message ||
          "Subject created successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create subject.",
      );
    },
  });
}

/* =========================================================
   UPDATE
========================================================= */

export function useUpdateAcademicSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateAcademicSubjectInput;
    }) =>
      updateAcademicSubject(id, input),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: academicSubjectKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey:
          academicSubjectKeys.detail(
            variables.id,
          ),
      });

      toast.success(
        response.message ||
          "Subject updated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update subject.",
      );
    },
  });
}

/* =========================================================
   DEACTIVATE
========================================================= */

export function useDeactivateAcademicSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      id: string,
    ) =>
      deactivateAcademicSubject(id),

    onSuccess: (response, id) => {
      queryClient.invalidateQueries({
        queryKey: academicSubjectKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey:
          academicSubjectKeys.detail(id),
      });

      toast.success(
        response.message ||
          "Subject deactivated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to deactivate subject.",
      );
    },
  });
}

/* =========================================================
   REACTIVATE
========================================================= */

export function useReactivateAcademicSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      id: string,
    ) =>
      reactivateAcademicSubject(id),

    onSuccess: (response, id) => {
      queryClient.invalidateQueries({
        queryKey: academicSubjectKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey:
          academicSubjectKeys.detail(id),
      });

      toast.success(
        response.message ||
          "Subject reactivated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to reactivate subject.",
      );
    },
  });
}