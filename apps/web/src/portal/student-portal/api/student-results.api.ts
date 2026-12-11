import type { ApiResponse } from "../../../features/examinations/types/student-exams.types";
import { api } from "../../../lib/api";
import type { StudentResultsResponse } from "../types/Student-results.types";

export async function getMyStudentResults(): Promise<StudentResultsResponse> {
  const response = await api<ApiResponse<StudentResultsResponse>>(
    "/student-portal/results",
  );

  return response.data;
}
