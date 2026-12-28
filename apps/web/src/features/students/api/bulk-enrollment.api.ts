/*
 * Additions for enrollment.api.ts and useEnrollments.ts.
 * Merge into the existing files; do not replace their existing exports.
 */

import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "../../examinations/types/student-exams.types";
import { enrollmentKeys } from "../hooks/useEnrollments";
import { api } from "../../../lib/api";
import type { Enrollment } from "./enrollment.api";

// ---- enrollment.api.ts additions ----
export interface BulkEligibleEnrollmentsQuery {
  sourceTermId: string;
  classId: string;
  sectionId?: string;
  page?: number;
  limit?: number;
}

export interface BulkEligibleEnrollmentsPage {
  enrollments: Enrollment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sourceTotal: number;
  alreadyEnrolledCount: number;
  class: { id: string; name: string; code: string };
  sourcePeriod: { id: string; name: string };
  targetPeriod: { id: string; name: string };
  academicSession: { id: string; name: string };
}

export async function getBulkEligibleEnrollments(
  query: BulkEligibleEnrollmentsQuery,
): Promise<BulkEligibleEnrollmentsPage> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });

  const response = await api<ApiResponse<BulkEligibleEnrollmentsPage>>(
    `/enrollments/bulk/eligible?${params.toString()}`,
  );
  return response.data;
}

// Extend the existing bulk input with this optional property:
// sectionId?: string;

// ---- useEnrollments.ts additions ----
// Add getBulkEligibleEnrollments and BulkEligibleEnrollmentsQuery to the
// existing imports from ../api/enrollment.api.

export function useBulkEligibleEnrollments(
  query: BulkEligibleEnrollmentsQuery,
  enabled: boolean,
) {
  return useQuery({
    queryKey: [...enrollmentKeys.all, "bulk-eligible", query] as const,
    queryFn: () => getBulkEligibleEnrollments(query),
    enabled,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}

// In the existing useBulkEnrollStudents() mutation onSuccess, add:
// void queryClient.invalidateQueries({
//   queryKey: [...enrollmentKeys.all, "bulk-eligible"],
// });
