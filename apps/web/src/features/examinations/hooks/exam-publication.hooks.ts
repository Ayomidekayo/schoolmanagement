
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getExamPublicationHistory,
  publishExam,
  withdrawExam,
  republishExam,
  returnExamToDraft,
  createDraftRevision,
} from "../api/exam-publication.api.ts";

const publicationKeys = {
  all: ["exam-publication"] as const,
  history: (examId: string) =>
    [...publicationKeys.all, "history", examId] as const,
};

function invalidateExamData(
  queryClient: ReturnType<typeof useQueryClient>,
  examId: string,
) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: ["exams"],
    }),
    queryClient.invalidateQueries({
      queryKey: publicationKeys.history(examId),
    }),
  ]);
}

function showError(error: unknown, fallback: string) {
  toast.error(
    error instanceof Error ? error.message : fallback,
  );
}

export function useExamPublicationHistory(
  examId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: publicationKeys.history(examId),
    queryFn: () => getExamPublicationHistory(examId),
    enabled: Boolean(examId) && enabled,
    staleTime: 15_000,
  });
}

export function usePublishExam(examId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => publishExam(examId),

    onSuccess: async () => {
      await invalidateExamData(queryClient, examId);
      toast.success("Examination published successfully.");
    },

    onError: (error) =>
      showError(error, "Unable to publish examination."),
  });
}

export function useWithdrawExam(examId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason: string) =>
      withdrawExam(examId, reason),

    onSuccess: async () => {
      await invalidateExamData(queryClient, examId);
      toast.success("Examination withdrawn successfully.");
    },

    onError: (error) =>
      showError(error, "Unable to withdraw examination."),
  });
}

export function useRepublishExam(examId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason?: string) =>
      republishExam(examId, reason),

    onSuccess: async () => {
      await invalidateExamData(queryClient, examId);
      toast.success("Examination republished successfully.");
    },

    onError: (error) =>
      showError(error, "Unable to republish examination."),
  });
}

export function useReturnExamToDraft(examId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason?: string) =>
      returnExamToDraft(examId, reason),

    onSuccess: async () => {
      await invalidateExamData(queryClient, examId);
      toast.success("Examination returned to draft.");
    },

    onError: (error) =>
      showError(error, "Unable to return examination to draft."),
  });
}

export function useCreateDraftRevision(examId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => createDraftRevision(examId),

    onSuccess: async () => {
      await invalidateExamData(queryClient, examId);
      toast.success("New draft revision created successfully.");
    },

    onError: (error) =>
      showError(error, "Unable to create examination revision."),
  });
}
