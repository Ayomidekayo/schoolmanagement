import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  assignExamSubject,
  createExam,
  deleteExam,
  deleteExamSubject,
  getExam,
  getExamOptions,
  getExams,
  updateExam,
  updateExamSubject,
} from "../api/exams.api";
import type {
  AssignExamSubjectInput,
  CreateExamInput,
  UpdateExamSubjectInput,
} from "../types/exams.types";

export const examKeys = {
  all: ["exams"] as const,
  list: (filters: Record<string, unknown>) => [...examKeys.all, "list", filters] as const,
  options: (classId?: string) => [...examKeys.all, "options", classId ?? "all"] as const,
  detail: (id: string) => [...examKeys.all, "detail", id] as const,
};

function showError(error: unknown, fallback: string) {
  toast.error(error instanceof Error ? error.message : fallback);
}

export function useExamOptions(classId?: string) {
  return useQuery({
    queryKey: examKeys.options(classId),
    queryFn: async () => (await getExamOptions(classId)).data,
    staleTime: 60_000,
  });
}

export function useExams(
  filters: Record<string, string | number | undefined>,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: examKeys.list(filters),
    queryFn: async () => (await getExams(filters)).data,
    staleTime: 20_000,
    enabled: options?.enabled ?? true,
  });
}

export function useExam(examId: string) {
  return useQuery({
    queryKey: examKeys.detail(examId),
    queryFn: async () => (await getExam(examId)).data,
    enabled: Boolean(examId),
  });
}

export function useCreateExam() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateExamInput) => createExam(input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: examKeys.all });
      toast.success("Examination created successfully.");
    },
    onError: (error) => showError(error, "Unable to create examination."),
  });
}

export function useUpdateExam(examId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<CreateExamInput>) => updateExam(examId, input),
    onSuccess: async (response) => {
      client.setQueryData(examKeys.detail(examId), response.data);
      await client.invalidateQueries({ queryKey: examKeys.all });
      toast.success("Examination updated successfully.");
    },
    onError: (error) => showError(error, "Unable to update examination."),
  });
}

export function useDeleteExam() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (examId: string) => deleteExam(examId),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: examKeys.all });
      toast.success("Examination deleted successfully.");
    },
    onError: (error) => showError(error, "Unable to delete examination."),
  });
}

export function useAssignExamSubject(examId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: AssignExamSubjectInput) => assignExamSubject(examId, input),
    onSuccess: async (response) => {
      client.setQueryData(examKeys.detail(examId), response.data);
      await client.invalidateQueries({ queryKey: examKeys.all });
      toast.success("Subject added to examination.");
    },
    onError: (error) => showError(error, "Unable to add subject."),
  });
}

export function useUpdateExamSubject(examId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      examSubjectId,
      input,
    }: {
      examSubjectId: string;
      input: UpdateExamSubjectInput;
    }) => updateExamSubject(examId, examSubjectId, input),
    onSuccess: async (response) => {
      client.setQueryData(examKeys.detail(examId), response.data);
      await client.invalidateQueries({ queryKey: examKeys.all });
      toast.success("Examination subject updated.");
    },
    onError: (error) => showError(error, "Unable to update examination subject."),
  });
}

export function useDeleteExamSubject(examId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (examSubjectId: string) => deleteExamSubject(examId, examSubjectId),
    onSuccess: async (response) => {
      client.setQueryData(examKeys.detail(examId), response.data);
      await client.invalidateQueries({ queryKey: examKeys.all });
      toast.success("Subject removed from examination.");
    },
    onError: (error) => showError(error, "Unable to remove subject."),
  });
}
