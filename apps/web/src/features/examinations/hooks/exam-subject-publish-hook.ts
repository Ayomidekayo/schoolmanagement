import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  publishExamSubjects,
  republishExamSubjects,
  withdrawExamSubjects,
} from "../api/exam-subject-publish.api";

function showError(error: unknown, fallback: string) {
  toast.error(error instanceof Error ? error.message : fallback);
}

function useRefreshExam(successMessage: string) {
  const client = useQueryClient();
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["exams"] }),
      client.invalidateQueries({ queryKey: ["student-exams"] }),
      client.invalidateQueries({ queryKey: ["exam-publication"] }),
    ]);
    toast.success(successMessage);
  };
}

export function usePublishExamSubjects(examId: string) {
  const refresh = useRefreshExam("Subject paper(s) published successfully.");
  return useMutation({
    mutationFn: (subjectIds?: string[]) => publishExamSubjects(examId, subjectIds),
    onSuccess: refresh,
    onError: (error) => showError(error, "Unable to publish subject paper(s)."),
  });
}

export function useWithdrawExamSubjects(examId: string) {
  const refresh = useRefreshExam("Subject paper(s) withdrawn successfully.");
  return useMutation({
    mutationFn: (input: { subjectIds: string[]; reason: string }) => withdrawExamSubjects(examId, input),
    onSuccess: refresh,
    onError: (error) => showError(error, "Unable to withdraw subject paper(s)."),
  });
}

export function useRepublishExamSubjects(examId: string) {
  const refresh = useRefreshExam("Subject paper(s) republished successfully.");
  return useMutation({
    mutationFn: (input: { subjectIds: string[]; reason?: string }) => republishExamSubjects(examId, input),
    onSuccess: refresh,
    onError: (error) => showError(error, "Unable to republish subject paper(s)."),
  });
}
