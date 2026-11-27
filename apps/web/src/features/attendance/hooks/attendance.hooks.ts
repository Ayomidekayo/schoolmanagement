import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import {
  approveAttendanceCorrection,
  bulkMarkAttendance,
  closeAttendanceSession,
  getAcademicSessionOptions,
  getAttendanceCorrections,
  getAttendanceRecords,
  getAttendanceSession,
  getAttendanceSessions,
  getAttendanceSummary,
  getTermOptions,
  markAttendanceRecord,
  openAttendanceSession,
  rejectAttendanceCorrection,
  requestAttendanceCorrection,
} from "../api/attendance.api";

import type {
  AcademicSessionOption,
  AttendanceCorrectionListQuery,
  AttendanceRecordListQuery,
  AttendanceSessionListQuery,
  BulkMarkAttendanceInput,
  MarkAttendanceInput,
  OpenAttendanceSessionInput,
  ReferenceList,
  RequestAttendanceCorrectionInput,
  ReviewAttendanceCorrectionInput,
  TermOption,
} from "../types/attendance.types";

// ============================================================
// QUERY KEYS
// ============================================================

export const attendanceKeys = {
  all: ["attendance"] as const,

  sessions: () =>
    [...attendanceKeys.all, "sessions"] as const,

  sessionLists: () =>
    [...attendanceKeys.sessions(), "list"] as const,

  sessionList: (query: AttendanceSessionListQuery) =>
    [...attendanceKeys.sessionLists(), query] as const,

  sessionDetails: () =>
    [...attendanceKeys.sessions(), "detail"] as const,

  session: (id: string) =>
    [...attendanceKeys.sessionDetails(), id] as const,

  recordLists: (sessionId: string) =>
    [...attendanceKeys.all, "records", sessionId] as const,

  records: (sessionId: string, query: AttendanceRecordListQuery) =>
    [...attendanceKeys.recordLists(sessionId), query] as const,

  summaries: () =>
    [...attendanceKeys.all, "summary"] as const,

  summary: (sessionId: string) =>
    [...attendanceKeys.summaries(), sessionId] as const,

  corrections: () =>
    [...attendanceKeys.all, "corrections"] as const,

  correctionLists: () =>
    [...attendanceKeys.corrections(), "list"] as const,

  correctionList: (query: AttendanceCorrectionListQuery) =>
    [...attendanceKeys.correctionLists(), query] as const,

  academicSessions: () =>
    [...attendanceKeys.all, "reference-academic-sessions"] as const,

  terms: (academicSessionId: string) =>
    [...attendanceKeys.all, "reference-terms", academicSessionId] as const,
};

function getItems<T>(value: ReferenceList<T> | T[] | undefined): T[] {
  if (Array.isArray(value)) return value as T[];
  return (value as ReferenceList<T> | undefined)?.items ?? [];
}

// ============================================================
// SESSION LIST / DETAIL
// ============================================================

export function useAttendanceSessions(
  query: AttendanceSessionListQuery,
) {
  return useQuery({
    queryKey: attendanceKeys.sessionList(query),
    queryFn: async () => {
      const response = await getAttendanceSessions(query);
      return response.data;
    },
    staleTime: 30_000,
    placeholderData: (previousData) => previousData,
  });
}

export function useAttendanceSession(sessionId: string) {
  return useQuery({
    queryKey: attendanceKeys.session(sessionId),
    queryFn: async () => {
      const response = await getAttendanceSession(sessionId);
      return response.data;
    },
    enabled: Boolean(sessionId),
    staleTime: 30_000,
  });
}

// ============================================================
// ATTENDANCE RECORDS / SUMMARY
// ============================================================

export function useAttendanceRecords(
  sessionId: string,
  query: AttendanceRecordListQuery,
) {
  return useQuery({
    queryKey: attendanceKeys.records(sessionId, query),
    queryFn: async () => {
      const response = await getAttendanceRecords(sessionId, query);
      return response.data;
    },
    enabled: Boolean(sessionId),
    staleTime: 15_000,
    placeholderData: (previousData) => previousData,
  });
}

export function useAttendanceSummary(sessionId: string) {
  return useQuery({
    queryKey: attendanceKeys.summary(sessionId),
    queryFn: async () => {
      const response = await getAttendanceSummary(sessionId);
      return response.data;
    },
    enabled: Boolean(sessionId),
    staleTime: 15_000,
    refetchInterval: 30_000,
  });
}

// ============================================================
// REFERENCE DATA
// ============================================================

export function useAcademicSessionOptions() {
  return useQuery({
    queryKey: attendanceKeys.academicSessions(),
    queryFn: async () => {
      const response = await getAcademicSessionOptions();
      return getItems<AcademicSessionOption>(response.data);
    },
    staleTime: 60_000,
  });
}

export function useAttendanceTermOptions(academicSessionId: string) {
  return useQuery({
    queryKey: attendanceKeys.terms(academicSessionId),
    queryFn: async () => {
      const response = await getTermOptions(academicSessionId);
      return getItems<TermOption>(response.data);
    },
    enabled: Boolean(academicSessionId),
    staleTime: 60_000,
  });
}

// ============================================================
// OPEN SESSION
// ============================================================

export function useOpenAttendanceSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: OpenAttendanceSessionInput) =>
      openAttendanceSession(input),

    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: attendanceKeys.sessions(),
      });

      toast.success(
        response.message || "Attendance session opened successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to open attendance session.",
      );
    },
  });
}

// ============================================================
// MARK ONE RECORD
// ============================================================

export function useMarkAttendanceRecord(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      recordId,
      input,
    }: {
      recordId: string;
      input: MarkAttendanceInput;
    }) => markAttendanceRecord(sessionId, recordId, input),

    onSuccess: async (response) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.recordLists(sessionId),
        }),
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.summary(sessionId),
        }),
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.session(sessionId),
        }),
      ]);

      toast.success(response.message || "Attendance saved successfully.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Unable to save attendance.",
      );
    },
  });
}

// ============================================================
// BULK MARK
// ============================================================

export function useBulkMarkAttendance(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: BulkMarkAttendanceInput) =>
      bulkMarkAttendance(sessionId, input),

    onSuccess: async (response) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.recordLists(sessionId),
        }),
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.summary(sessionId),
        }),
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.session(sessionId),
        }),
      ]);

      toast.success(
        response.message || "Attendance records saved successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save the selected attendance records.",
      );
    },
  });
}

// ============================================================
// CLOSE SESSION
// ============================================================

export function useCloseAttendanceSession(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => closeAttendanceSession(sessionId),

    onSuccess: async (response) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.sessions(),
        }),
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.session(sessionId),
        }),
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.summary(sessionId),
        }),
      ]);

      toast.success(response.message || "Attendance session closed successfully.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to close attendance session.",
      );
    },
  });
}

// ============================================================
// CORRECTION REQUESTS
// ============================================================

export function useRequestAttendanceCorrection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      recordId,
      input,
    }: {
      recordId: string;
      input: RequestAttendanceCorrectionInput;
    }) => requestAttendanceCorrection(recordId, input),

    onSuccess: async (response) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.corrections(),
        }),
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.all,
        }),
      ]);

      toast.success(
        response.message || "Correction request submitted for review.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to submit the correction request.",
      );
    },
  });
}

export function useAttendanceCorrections(
  query: AttendanceCorrectionListQuery,
) {
  return useQuery({
    queryKey: attendanceKeys.correctionList(query),
    queryFn: async () => {
      const response = await getAttendanceCorrections(query);
      return response.data;
    },
    staleTime: 30_000,
    placeholderData: (previousData) => previousData,
  });
}

export function useReviewAttendanceCorrection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      correctionId,
      decision,
      input,
    }: {
      correctionId: string;
      decision: "approve" | "reject";
      input?: ReviewAttendanceCorrectionInput;
    }) =>
      decision === "approve"
        ? approveAttendanceCorrection(correctionId, input)
        : rejectAttendanceCorrection(correctionId, input),

    onSuccess: async (response, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.correctionLists(),
        }),
        queryClient.invalidateQueries({
          queryKey: attendanceKeys.all,
        }),
      ]);

      toast.success(
        response.message ||
          (variables.decision === "approve"
            ? "Attendance correction approved successfully."
            : "Attendance correction rejected successfully."),
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to review attendance correction.",
      );
    },
  });
}
