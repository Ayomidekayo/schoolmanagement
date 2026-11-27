import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getStudentAttempt,
  getStudentExams,
  saveStudentAnswer,
  startStudentExam,
  submitStudentExam,
} from "../api/student-exams.api";
import type { StudentAnswerInput } from "../types/student-exams.types";

export const studentExamKeys = {
  all: ["student-exams"] as const,
  list: () => [...studentExamKeys.all, "list"] as const,
  attempt: (attemptId: string) => [...studentExamKeys.all, "attempt", attemptId] as const,
};

export function useStudentExams() {
  return useQuery({
    queryKey: studentExamKeys.list(),
    queryFn: getStudentExams,
    staleTime: 10_000,
    refetchOnWindowFocus: true,
  });
}

export function useStartStudentExam() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ examId, examSubjectId }: { examId: string; examSubjectId: string }) => startStudentExam(examId, examSubjectId),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: studentExamKeys.list() }),
    onError: (error) => toast.error(error instanceof Error ? error.message : "Unable to open this examination."),
  });
}

export function useStudentAttempt(attemptId: string) {
  return useQuery({
    queryKey: studentExamKeys.attempt(attemptId),
    queryFn: () => getStudentAttempt(attemptId),
    enabled: Boolean(attemptId),
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => query.state.data?.attempt.isSubmitted ? false : 15_000,
  });
}

export function useSaveStudentAnswer(attemptId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ questionId, input }: { questionId: string; input: StudentAnswerInput }) => saveStudentAnswer(attemptId, questionId, input),
    onError: (error) => toast.error(error instanceof Error ? error.message : "Unable to save your answer."),
    onSuccess: async (result) => {
      queryClient.setQueryData(studentExamKeys.attempt(attemptId), (current: Awaited<ReturnType<typeof getStudentAttempt>> | undefined) => {
        if (!current) return current;
        return {
          ...current,
          answers: {
            ...current.answers,
            [result.answer.questionId]: result.answer,
          },
        };
      });
    },
  });
}

export function useSubmitStudentExam(attemptId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => submitStudentExam(attemptId),
    onError: (error) => toast.error(error instanceof Error ? error.message : "Unable to submit your examination."),
    onSuccess: async (data) => {
      queryClient.setQueryData(studentExamKeys.attempt(attemptId), data);
      await queryClient.invalidateQueries({ queryKey: studentExamKeys.list() });
    },
  });
}
