import { api } from "../../../lib/api";
import type {
  ApiResponse,
  StudentAnswerInput,
  StudentAttempt,
  StudentExamListItem,
} from "../types/student-exams.types";

const root = "/student-exams";

export async function getStudentExams() {
  const response = await api<ApiResponse<{ student: { id: string; admissionNumber: string; firstName: string; lastName: string }; items: StudentExamListItem[] }>>(root);
  return response.data;
}

export async function startStudentExam(examId: string, examSubjectId: string) {
  const response = await api<ApiResponse<StudentAttempt>>(
    `${root}/${encodeURIComponent(examId)}/subjects/${encodeURIComponent(examSubjectId)}/start`,
    { method: "POST" },
  );
  return response.data;
}

export async function getStudentAttempt(attemptId: string) {
  const response = await api<ApiResponse<StudentAttempt>>(
    `${root}/attempts/${encodeURIComponent(attemptId)}`,
  );
  return response.data;
}

export async function saveStudentAnswer(
  attemptId: string,
  questionId: string,
  input: StudentAnswerInput,
) {
  const response = await api<ApiResponse<{ answer: { questionId: string; selectedOption: "A" | "B" | "C" | "D" | "E" | null; answerText: string | null; updatedAt: string }; savedAt: string }>>(
    `${root}/attempts/${encodeURIComponent(attemptId)}/answers/${encodeURIComponent(questionId)}`,
    { method: "PATCH", body: input },
  );
  return response.data;
}

export async function submitStudentExam(attemptId: string) {
  const response = await api<ApiResponse<StudentAttempt>>(
    `${root}/attempts/${encodeURIComponent(attemptId)}/submit`,
    { method: "POST" },
  );
  return response.data;
}
