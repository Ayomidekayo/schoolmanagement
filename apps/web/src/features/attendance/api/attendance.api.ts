import { api } from "../../../lib/api";
import type {
  AcademicSessionOption,
  AttendanceCorrection,
  AttendanceCorrectionListQuery,
  AttendanceListResult,
  AttendanceRecord,
  AttendanceRecordListQuery,
  AttendanceSession,
  AttendanceSessionListQuery,
  AttendanceSummary,
  BulkMarkAttendanceInput,
  MarkAttendanceInput,
  OpenAttendanceSessionInput,
  ReferenceList,
  RequestAttendanceCorrectionInput,
  ReviewAttendanceCorrectionInput,
  TermOption,
} from "../types/attendance.types";

/** Keep the same response-envelope convention as SchoolOS academic APIs. */
export interface AttendanceApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

function withQuery(
  endpoint: string,
  values: object,
): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }

  const query = params.toString();
  return query ? `${endpoint}?${query}` : endpoint;
}

const BASE = "/attendance";

export function getAttendanceSessions(
  query: AttendanceSessionListQuery,
) {
  return api<AttendanceApiResponse<AttendanceListResult<AttendanceSession>>>(
    withQuery(`${BASE}/sessions`, query),
  );
}

export function getAttendanceSession(sessionId: string) {
  return api<AttendanceApiResponse<AttendanceSession>>(
    `${BASE}/sessions/${encodeURIComponent(sessionId)}`,
  );
}

export function getAttendanceRecords(
  sessionId: string,
  query: AttendanceRecordListQuery,
) {
  return api<AttendanceApiResponse<AttendanceListResult<AttendanceRecord>>>(
    withQuery(
      `${BASE}/sessions/${encodeURIComponent(sessionId)}/records`,
      query,
    ),
  );
}

export function getAttendanceSummary(sessionId: string) {
  return api<AttendanceApiResponse<AttendanceSummary>>(
    `${BASE}/sessions/${encodeURIComponent(sessionId)}/summary`,
  );
}

export function openAttendanceSession(input: OpenAttendanceSessionInput) {
  return api<AttendanceApiResponse<AttendanceSession>>(`${BASE}/sessions`, {
    method: "POST",
    body: input,
  });
}

export function markAttendanceRecord(
  sessionId: string,
  recordId: string,
  input: MarkAttendanceInput,
) {
  return api<AttendanceApiResponse<AttendanceRecord>>(
    `${BASE}/sessions/${encodeURIComponent(sessionId)}/records/${encodeURIComponent(recordId)}`,
    { method: "PATCH", body: input },
  );
}

export function bulkMarkAttendance(
  sessionId: string,
  input: BulkMarkAttendanceInput,
) {
  return api<AttendanceApiResponse<AttendanceRecord[]>>(
    `${BASE}/sessions/${encodeURIComponent(sessionId)}/records/bulk`,
    { method: "PATCH", body: input },
  );
}

export function closeAttendanceSession(sessionId: string) {
  return api<AttendanceApiResponse<AttendanceSession>>(
    `${BASE}/sessions/${encodeURIComponent(sessionId)}/close`,
    { method: "POST" },
  );
}

export function requestAttendanceCorrection(
  recordId: string,
  input: RequestAttendanceCorrectionInput,
) {
  return api<AttendanceApiResponse<AttendanceCorrection>>(
    `${BASE}/records/${encodeURIComponent(recordId)}/corrections`,
    { method: "POST", body: input },
  );
}

export function getAttendanceCorrections(
  query: AttendanceCorrectionListQuery,
) {
  return api<AttendanceApiResponse<AttendanceListResult<AttendanceCorrection>>>(
    withQuery(`${BASE}/corrections`, query),
  );
}

export function approveAttendanceCorrection(
  correctionId: string,
  input: ReviewAttendanceCorrectionInput = {},
) {
  return api<AttendanceApiResponse<AttendanceCorrection>>(
    `${BASE}/corrections/${encodeURIComponent(correctionId)}/approve`,
    { method: "POST", body: input },
  );
}

export function rejectAttendanceCorrection(
  correctionId: string,
  input: ReviewAttendanceCorrectionInput = {},
) {
  return api<AttendanceApiResponse<AttendanceCorrection>>(
    `${BASE}/corrections/${encodeURIComponent(correctionId)}/reject`,
    { method: "POST", body: input },
  );
}

/**
 * Reference-data adapters. Update these endpoint constants if the
 * corresponding SchoolOS modules use different route prefixes.
 */
const ACADEMIC_SESSIONS_ENDPOINT = "/academic-sessions";
const TERMS_ENDPOINT = "/terms";

export function getAcademicSessionOptions() {
  return api<
    AttendanceApiResponse<
      ReferenceList<AcademicSessionOption> | AcademicSessionOption[]
    >
  >(
    withQuery(ACADEMIC_SESSIONS_ENDPOINT, {
      page: 1,
      limit: 100,
      isActive: true,
    }),
  );
}

export function getTermOptions(academicSessionId: string) {
  return api<
    AttendanceApiResponse<ReferenceList<TermOption> | TermOption[]>
  >(
    withQuery(TERMS_ENDPOINT, {
      academicSessionId,
      page: 1,
      limit: 100,
      isActive: true,
    }),
  );
}
