/**
 * APPEND THESE FUNCTIONS TO YOUR EXISTING attendance.api.ts.
 * That file already imports/uses the shared `api` helper. Keep its existing
 * api import and do not introduce a second HTTP client.
 */

import { api } from "../../../lib/api";
import type {
  ApiResponse,
  ClassTodayAttendanceOverview,
  OpenTodayAttendanceResult,
  TodayAttendanceOverview,
} from "../types/attendance.today.types";



export function getClassTodayAttendance(classId: string) {
  return api<ApiResponse<ClassTodayAttendanceOverview>>(
    `/attendance/classes/${encodeURIComponent(classId)}/today`,
    {
      method: "GET",
    },
  );
}

export function getTodayAttendanceSections() {
  return api<ApiResponse<TodayAttendanceOverview>>(
    "/attendance/today/sections",
    { method: "GET" },
  );
}

export function openTodayAttendanceSection(sectionId: string) {
  return api<ApiResponse<OpenTodayAttendanceResult>>(
    `/attendance/today/sections/${encodeURIComponent(sectionId)}/open`,
    { method: "POST" },
  );
}


export function openClassTodayAttendanceSection(
  classId: string,
  sectionId?: string | null,
) {
  const basePath = `/attendance/classes/${encodeURIComponent(classId)}`;

  const endpoint = sectionId
    ? `${basePath}/sections/${encodeURIComponent(sectionId)}/today/open`
    : `${basePath}/today/open`;

  return api<ApiResponse<OpenTodayAttendanceResult>>(
    endpoint,
    {
      method: "POST",
    },
  );
}