import { api } from "../../../lib/api";
import type {
  AssignExamSubjectInput,
  CreateExamInput,
  ExamApiResponse,
  ExamDetail,
  ExamListResult,
  ExamOptions,
  UpdateExamSubjectInput,
} from "../types/exams.types";

const BASE = "/exams";

export function getExamOptions(classId?: string) {
  const query = classId ? `?classId=${encodeURIComponent(classId)}` : "";
  return api<ExamApiResponse<ExamOptions>>(`${BASE}/options${query}`);
}

export function getExams(params: Record<string, string | number | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, String(value));
  });
  const query = search.toString();
  return api<ExamApiResponse<ExamListResult>>(`${BASE}${query ? `?${query}` : ""}`);
}

export function createExam(input: CreateExamInput) {
  return api<ExamApiResponse<ExamDetail>>(BASE, { method: "POST", body: input });
}

export function getExam(examId: string) {
  return api<ExamApiResponse<ExamDetail>>(`${BASE}/${encodeURIComponent(examId)}`);
}

export function updateExam(examId: string, input: Partial<CreateExamInput>) {
  return api<ExamApiResponse<ExamDetail>>(`${BASE}/${encodeURIComponent(examId)}`, { method: "PATCH", body: input });
}

export function deleteExam(examId: string) {
  return api<ExamApiResponse<{ id: string; isDeleted: boolean }>>(`${BASE}/${encodeURIComponent(examId)}`, { method: "DELETE" });
}

export function assignExamSubject(examId: string, input: AssignExamSubjectInput) {
  return api<ExamApiResponse<ExamDetail>>(`${BASE}/${encodeURIComponent(examId)}/subjects`, { method: "POST", body: input });
}

export function updateExamSubject(examId: string, examSubjectId: string, input: UpdateExamSubjectInput) {
  return api<ExamApiResponse<ExamDetail>>(`${BASE}/${encodeURIComponent(examId)}/subjects/${encodeURIComponent(examSubjectId)}`, { method: "PATCH", body: input });
}

export function deleteExamSubject(examId: string, examSubjectId: string) {
  return api<ExamApiResponse<{ id: string; isDeleted: boolean }>>(`${BASE}/${encodeURIComponent(examId)}/subjects/${encodeURIComponent(examSubjectId)}`, { method: "DELETE" });
}
