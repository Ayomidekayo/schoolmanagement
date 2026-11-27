import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createExamQuestion,
  deleteExamQuestion,
  getExamQuestions,
  updateExamQuestion,
} from "../api/exam-questions.api";
import type { ExamQuestionInput } from "../types/exam-questions.types";

export const examQuestionKeys = {
  all: ["exam-questions"] as const,
  list: (examId: string, examSubjectId: string) => [...examQuestionKeys.all, examId, examSubjectId] as const,
};

function showError(error: unknown, fallback: string) {
  toast.error(error instanceof Error ? error.message : fallback);
}

export function useExamQuestions(examId: string, examSubjectId: string) {
  return useQuery({
    queryKey: examQuestionKeys.list(examId, examSubjectId),
    queryFn: async () => (await getExamQuestions(examId, examSubjectId)).data,
    enabled: Boolean(examId && examSubjectId),
    staleTime: 15_000,
  });
}

export function useCreateExamQuestion(examId: string, examSubjectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ExamQuestionInput) => createExamQuestion(examId, examSubjectId, input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: examQuestionKeys.list(examId, examSubjectId) });
      await client.invalidateQueries({ queryKey: ["exams", "detail", examId] });
      toast.success("Question added to the paper.");
    },
    onError: (error) => showError(error, "Unable to add question."),
  });
}

export function useUpdateExamQuestion(examId: string, examSubjectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ questionId, input }: { questionId: string; input: ExamQuestionInput }) => updateExamQuestion(examId, examSubjectId, questionId, input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: examQuestionKeys.list(examId, examSubjectId) });
      await client.invalidateQueries({ queryKey: ["exams", "detail", examId] });
      toast.success("Question updated.");
    },
    onError: (error) => showError(error, "Unable to update question."),
  });
}

export function useDeleteExamQuestion(examId: string, examSubjectId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (questionId: string) => deleteExamQuestion(examId, examSubjectId, questionId),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: examQuestionKeys.list(examId, examSubjectId) });
      await client.invalidateQueries({ queryKey: ["exams", "detail", examId] });
      toast.success("Question removed.");
    },
    onError: (error) => showError(error, "Unable to remove question."),
  });
}
