import { api } from "../../../lib/api";

import type {
  ApiResponse,
  StudentPortalDashboard,
  StudentPortalEnrollmentList,
  StudentPortalStudent,
  StudentPortalAttendanceResponse,
  StudentTimetableData,
  StudentTimetableApiResponse,
} from "../types/student-portal.types";

export async function getMyStudentProfile(): Promise<StudentPortalStudent> {
  const response = await api<ApiResponse<StudentPortalStudent>>(
    "/student-portal/me",
  );

  return response.data;
}

export async function getMyStudentDashboard(): Promise<StudentPortalDashboard> {
  const response = await api<ApiResponse<StudentPortalDashboard>>(
    "/student-portal/dashboard",
  );

  return response.data;
}

export async function getMyStudentEnrollments(): Promise<StudentPortalEnrollmentList> {
  const response = await api<ApiResponse<StudentPortalEnrollmentList>>(
    "/student-portal/enrollments",
  );

  return response.data;
}


export async function getMyStudentAttendance(): Promise<StudentPortalAttendanceResponse> {
  const response = await api<ApiResponse<StudentPortalAttendanceResponse>>(
    "/student-portal/attendance",
  );

  return response.data;
}
export async function getMyStudentTimetable(): Promise<StudentTimetableData> {
  const response = await api<StudentTimetableApiResponse<StudentTimetableData>>(
    "/student-portal/timetable",
  );

  return response.data;
}

