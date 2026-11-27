import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  createAcademicSession,
  createTerm,
  deleteAcademicSession,
  deleteTerm,
  getAcademicSessionById,
  getAcademicSessions,
  getTerms,
  updateAcademicSession,
  updateTerm,
} from "../api/academic-session.api";

import type {
  AcademicSessionListQuery,
  CreateAcademicSessionInput,
  CreateTermInput,
  UpdateAcademicSessionInput,
  UpdateTermInput,
} from "../types/academic.types";

export const academicSessionKeys = {
  all: ["academic-sessions"] as const,

  lists: () =>
    [...academicSessionKeys.all, "list"] as const,

  list: (query: AcademicSessionListQuery) =>
    [...academicSessionKeys.lists(), query] as const,

  details: () =>
    [...academicSessionKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...academicSessionKeys.details(), id] as const,

  terms: (sessionId: string) =>
    [...academicSessionKeys.all, "terms", sessionId] as const,
};

export function useAcademicSessions(
  query: AcademicSessionListQuery = {},
) {
  return useQuery({
    queryKey: academicSessionKeys.list(query),

    queryFn: async () => {
      const response = await getAcademicSessions(query);

      return response.data;
    },

    placeholderData: (previousData) => previousData,
  });
}

export function useAcademicSessionById(id: string) {
  return useQuery({
    queryKey: academicSessionKeys.detail(id),

    queryFn: async () => {
      const response = await getAcademicSessionById(id);

      return response.data;
    },

    enabled: Boolean(id),
  });
}

export function useAcademicSessionTerms(
  sessionId: string,
) {
  return useQuery({
    queryKey: academicSessionKeys.terms(sessionId),

    queryFn: async () => {
      const response = await getTerms(sessionId);

      return response.data;
    },

    enabled: Boolean(sessionId),
  });
}

export function useCreateAcademicSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      input: CreateAcademicSessionInput,
    ) => createAcademicSession(input),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.all,
      });

      toast.success(
        response.message ||
          "Academic session created successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create academic session.",
      );
    },
  });
}

export function useUpdateAcademicSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateAcademicSessionInput;
    }) => updateAcademicSession(id, input),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.detail(
          variables.id,
        ),
      });

      toast.success(
        response.message ||
          "Academic session updated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update academic session.",
      );
    },
  });
}

export function useDeleteAcademicSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      deleteAcademicSession(id),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.all,
      });

      toast.success(
        response.message ||
          "Academic session deleted successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete academic session.",
      );
    },
  });
}

export function useCreateTerm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      input,
    }: {
      sessionId: string;
      input: CreateTermInput;
    }) => createTerm(sessionId, input),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.terms(
          variables.sessionId,
        ),
      });

      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.detail(
          variables.sessionId,
        ),
      });

      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.lists(),
      });

      toast.success(
        response.message ||
          "Term created successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create term.",
      );
    },
  });
}

export function useUpdateTerm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      termId,
      input,
    }: {
      sessionId: string;
      termId: string;
      input: UpdateTermInput;
    }) => updateTerm(sessionId, termId, input),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.terms(
          variables.sessionId,
        ),
      });

      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.detail(
          variables.sessionId,
        ),
      });

      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.lists(),
      });

      toast.success(
        response.message ||
          "Term updated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update term.",
      );
    },
  });
}

export function useDeleteTerm() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      termId,
    }: {
      sessionId: string;
      termId: string;
    }) => deleteTerm(sessionId, termId),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.terms(
          variables.sessionId,
        ),
      });

      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.detail(
          variables.sessionId,
        ),
      });

      queryClient.invalidateQueries({
        queryKey: academicSessionKeys.lists(),
      });

      toast.success(
        response.message ||
          "Term deleted successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to delete term.",
      );
    },
  });
}