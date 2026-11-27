// import {
//   useMutation,
//   useQuery,
//   useQueryClient,
// } from "@tanstack/react-query";

// import { toast } from "sonner";

// import {
//   createEnrollment,
//   deactivateEnrollment,
//   getEnrollment,
//   getEnrollments,
//   updateEnrollment,
//   type CreateEnrollmentInput,
//   type EnrollmentListQuery,
//   type UpdateEnrollmentInput,
// } from "../api/enrollment.api";

// export const enrollmentKeys = {
//   all: ["enrollments"] as const,

//   lists: () =>
//     [...enrollmentKeys.all, "list"] as const,

//   list: (query: EnrollmentListQuery) =>
//     [...enrollmentKeys.lists(), query] as const,

//   details: () =>
//     [...enrollmentKeys.all, "detail"] as const,

//   detail: (id: string) =>
//     [...enrollmentKeys.details(), id] as const,

//   student: (studentId: string) =>
//     [...enrollmentKeys.all, "student", studentId] as const,
// };

// export function useEnrollments(
//   query: EnrollmentListQuery = {},
// ) {
//   return useQuery({
//     queryKey: enrollmentKeys.list(query),
//     queryFn: () => getEnrollments(query),
//   });
// }

// export function useStudentEnrollments(
//   studentId?: string,
// ) {
//   return useQuery({
//     queryKey: enrollmentKeys.student(
//       studentId ?? "",
//     ),
//     queryFn: () =>
//       getEnrollments({
//         studentId: studentId!,
//         page: 1,
//         limit: 100,
//       }),
//     enabled: Boolean(studentId),
//   });
// }

// export function useEnrollment(
//   enrollmentId?: string,
// ) {
//   return useQuery({
//     queryKey: enrollmentKeys.detail(
//       enrollmentId ?? "",
//     ),
//     queryFn: () => getEnrollment(enrollmentId!),
//     enabled: Boolean(enrollmentId),
//   });
// }

// /* -------------------------------------------------------------------------- */
// /* CREATE ENROLLMENT                                                           */
// /* -------------------------------------------------------------------------- */

// export function useCreateEnrollment() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (
//       input: CreateEnrollmentInput,
//     ) => createEnrollment(input),

//     onSuccess: (_, variables) => {
//       queryClient.invalidateQueries({
//         queryKey: enrollmentKeys.all,
//       });

//       queryClient.invalidateQueries({
//         queryKey: enrollmentKeys.student(
//           variables.studentId,
//         ),
//       });

//       queryClient.invalidateQueries({
//         queryKey: ["students"],
//       });

//       toast.success(
//         "Student enrolled successfully",
//         {
//           description:
//             "The student's enrollment has been created.",
//         },
//       );
//     },

//     onError: (error) => {
//       console.error(
//         "Create enrollment error:",
//         error,
//       );

//       toast.error(
//         "Unable to create enrollment",
//         {
//           description:
//             error instanceof Error
//               ? error.message
//               : "Something went wrong while creating the enrollment.",
//         },
//       );
//     },
//   });
// }

// /* -------------------------------------------------------------------------- */
// /* UPDATE ENROLLMENT                                                           */
// /* -------------------------------------------------------------------------- */

// export function useUpdateEnrollment() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: ({
//       enrollmentId,
//       input,
//     }: {
//       enrollmentId: string;
//       input: UpdateEnrollmentInput;
//     }) =>
//       updateEnrollment(
//         enrollmentId,
//         input,
//       ),

//     onSuccess: (enrollment) => {
//       queryClient.invalidateQueries({
//         queryKey: enrollmentKeys.all,
//       });

//       queryClient.invalidateQueries({
//         queryKey: enrollmentKeys.student(
//           enrollment.studentId,
//         ),
//       });

//       queryClient.invalidateQueries({
//         queryKey: ["students"],
//       });

//       toast.success(
//         "Enrollment updated successfully",
//         {
//           description:
//             "The student's enrollment has been updated.",
//         },
//       );
//     },

//     onError: (error) => {
//       console.error(
//         "Update enrollment error:",
//         error,
//       );

//       toast.error(
//         "Unable to update enrollment",
//         {
//           description:
//             error instanceof Error
//               ? error.message
//               : "Something went wrong while updating the enrollment.",
//         },
//       );
//     },
//   });
// }

// /* -------------------------------------------------------------------------- */
// /* DEACTIVATE ENROLLMENT                                                       */
// /* -------------------------------------------------------------------------- */

// export function useDeactivateEnrollment() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (
//       enrollmentId: string,
//     ) =>
//       deactivateEnrollment(
//         enrollmentId,
//       ),

//     onSuccess: (enrollment) => {
//       queryClient.invalidateQueries({
//         queryKey: enrollmentKeys.all,
//       });

//       queryClient.invalidateQueries({
//         queryKey: enrollmentKeys.student(
//           enrollment.studentId,
//         ),
//       });

//       queryClient.invalidateQueries({
//         queryKey: ["students"],
//       });

//       toast.success(
//         "Enrollment deactivated",
//         {
//           description:
//             "The student's enrollment has been deactivated.",
//         },
//       );
//     },

//     onError: (error) => {
//       console.error(
//         "Deactivate enrollment error:",
//         error,
//       );

//       toast.error(
//         "Unable to deactivate enrollment",
//         {
//           description:
//             error instanceof Error
//               ? error.message
//               : "Something went wrong while deactivating the enrollment.",
//         },
//       );
//     },
//   });
// }

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  changeEnrollment,
  createEnrollment,
  deactivateEnrollment,
  getEnrollment,
  getEnrollments,
  updateEnrollment,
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

export function useEnrollments(query: EnrollmentListQuery = {}) {
  return useQuery({
    queryKey: enrollmentKeys.list(query),
    queryFn: () => getEnrollments(query),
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
