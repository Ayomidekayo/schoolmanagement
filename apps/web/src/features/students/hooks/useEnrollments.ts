import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  bulkEnrollStudents,
  changeEnrollment,
  createEnrollment,
  deactivateEnrollment,
  getEnrollment,
  getEnrollments,
  updateEnrollment,
  type BulkEnrollStudentsInput,
  type ChangeEnrollmentInput,
  type CreateEnrollmentInput,
  type EnrollmentListQuery,
  type UpdateEnrollmentInput,
} from "../api/enrollment.api";

export const enrollmentKeys = {
  all: ["enrollments"] as const,
  lists: () => [...enrollmentKeys.all, "list"] as const,
  list: (query: EnrollmentListQuery) =>
    [...enrollmentKeys.lists(), query] as const,
  details: () => [...enrollmentKeys.all, "detail"] as const,
  detail: (id: string) => [...enrollmentKeys.details(), id] as const,
  student: (studentId: string) =>
    [...enrollmentKeys.all, "student", studentId] as const,
};

export function useEnrollments(
  query: EnrollmentListQuery = {},
  enabled = true,
) {
  return useQuery({
    queryKey: enrollmentKeys.list(query),
    queryFn: () => getEnrollments(query),
    enabled,
  });
}

/**
 * Returns records for this student in the backend-resolved current
 * academic session and term. The backend also returns academicContext,
 * even when the student has no enrollment for this period.
 */
export function useStudentEnrollments(studentId?: string) {
  return useQuery({
    queryKey: enrollmentKeys.student(studentId ?? ""),
    queryFn: () =>
      getEnrollments({
        studentId: studentId!,
        page: 1,
        limit: 20,
      }),
    enabled: Boolean(studentId),
    staleTime: 30 * 1000,
  });
}

export function useEnrollment(enrollmentId?: string) {
  return useQuery({
    queryKey: enrollmentKeys.detail(enrollmentId ?? ""),
    queryFn: () => getEnrollment(enrollmentId!),
    enabled: Boolean(enrollmentId),
  });
}

function invalidateEnrollmentData(
  queryClient: ReturnType<typeof useQueryClient>,
  studentId?: string,
) {
  void queryClient.invalidateQueries({
    queryKey: enrollmentKeys.all,
  });

  if (studentId) {
    void queryClient.invalidateQueries({
      queryKey: enrollmentKeys.student(studentId),
    });
  }

  void queryClient.invalidateQueries({
    queryKey: ["students"],
  });
}

export function useCreateEnrollment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateEnrollmentInput) =>
      createEnrollment(input),

    onSuccess: (enrollment) => {
      invalidateEnrollmentData(queryClient, enrollment.studentId);
      toast.success("Student placement assigned", {
        description: "The student's current academic placement has been saved.",
      });
    },

    onError: (error) => {
      console.error("Create enrollment error:", error);
      toast.error("Unable to assign placement", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while creating the enrollment.",
      });
    },
  });
}

export function useUpdateEnrollment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      enrollmentId,
      input,
    }: {
      enrollmentId: string;
      input: UpdateEnrollmentInput;
    }) => updateEnrollment(enrollmentId, input),

    onSuccess: (enrollment) => {
      invalidateEnrollmentData(queryClient, enrollment.studentId);
      void queryClient.invalidateQueries({
        queryKey: enrollmentKeys.detail(enrollment.id),
      });

      toast.success("Placement updated", {
        description: "The student's existing enrollment has been updated.",
      });
    },

    onError: (error) => {
      console.error("Update enrollment error:", error);
      toast.error("Unable to update placement", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while updating the enrollment.",
      });
    },
  });
}

export function useChangeEnrollment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      enrollmentId,
      input,
    }: {
      enrollmentId: string;
      input: ChangeEnrollmentInput;
    }) => changeEnrollment(enrollmentId, input),

    onSuccess: (enrollment) => {
      invalidateEnrollmentData(queryClient, enrollment.studentId);
      toast.success("Academic placement transferred", {
        description: "The previous enrollment has been retained in the student's history.",
      });
    },

    onError: (error) => {
      console.error("Change enrollment error:", error);
      toast.error("Unable to change academic placement", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while changing the placement.",
      });
    },
  });
}

export function useDeactivateEnrollment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentId: string) =>
      deactivateEnrollment(enrollmentId),

    onSuccess: (enrollment) => {
      invalidateEnrollmentData(queryClient, enrollment.studentId);
      toast.success("Enrollment withdrawn", {
        description: "The student's enrollment has been withdrawn.",
      });
    },

    onError: (error) => {
      console.error("Deactivate enrollment error:", error);
      toast.error("Unable to withdraw enrollment", {
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong while deactivating the enrollment.",
      });
    },
  });
}


export function useBulkEnrollStudents() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: BulkEnrollStudentsInput) => bulkEnrollStudents(input),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: enrollmentKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Bulk re-enrollment completed", {
        description: `${result.createdCount} enrolled; ${result.skippedCount} already had a record in this period.`,
      });
    },
    onError: (error) => {
      console.error("Bulk enrollment error:", error);
      toast.error("Unable to complete bulk re-enrollment", {
        description: error instanceof Error ? error.message : "Something went wrong. Please try again.",
      });
    },
  });
}
