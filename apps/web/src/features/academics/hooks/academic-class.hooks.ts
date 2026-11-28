import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  createAcademicClass,
  deactivateAcademicClass,
  getAcademicClassById,
  getAcademicClasses,
  reactivateAcademicClass,
  updateAcademicClass,
} from "../api/academic-class.api";

import type {
  AcademicClassListQuery,
  CreateAcademicClassInput,
  UpdateAcademicClassInput,
} from "../types/academic-class.types";

export const academicClassKeys = {
  all: ["academic-classes"] as const,

  lists: () =>
    [...academicClassKeys.all, "list"] as const,

  list: (query: AcademicClassListQuery) =>
    [...academicClassKeys.lists(), query] as const,

  details: () =>
    [...academicClassKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...academicClassKeys.details(), id] as const,
};

/* -------------------------------------------------------------------------- */
/* Queries                                                                    */
/* -------------------------------------------------------------------------- */

// export function useAcademicClasses(
//   query: AcademicClassListQuery = {},
// ) {
//   return useQuery({
//     queryKey: academicClassKeys.list(query),

//     queryFn: async () => {
//       const response =
//         await getAcademicClasses(query);

//       return response.data;
//     },

//     placeholderData: (previousData) =>
//       previousData,
//   });
// }
export function useAcademicClasses(
  query: AcademicClassListQuery = {},
  enabled = true,
) {
  return useQuery({
    queryKey: academicClassKeys.list(query),

    queryFn: async () => {
      const response = await getAcademicClasses(query);
      return response.data;
    },

    enabled,

    placeholderData: (previousData) =>
      previousData,
  });
}

export function useAcademicClassById(
  id: string,
) {
  return useQuery({
    queryKey: academicClassKeys.detail(id),

    queryFn: async () => {
      const response =
        await getAcademicClassById(id);

      return response.data;
    },

    enabled: Boolean(id),
  });
}

/* -------------------------------------------------------------------------- */
/* Create                                                                     */
/* -------------------------------------------------------------------------- */

export function useCreateAcademicClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      input: CreateAcademicClassInput,
    ) => createAcademicClass(input),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: academicClassKeys.all,
      });

      toast.success(
        response.message ||
          "Academic class created successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create academic class.",
      );
    },
  });
}

/* -------------------------------------------------------------------------- */
/* Update                                                                     */
/* -------------------------------------------------------------------------- */

export function useUpdateAcademicClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateAcademicClassInput;
    }) =>
      updateAcademicClass(id, input),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: academicClassKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: academicClassKeys.detail(
          variables.id,
        ),
      });

      toast.success(
        response.message ||
          "Academic class updated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update academic class.",
      );
    },
  });
}

/* -------------------------------------------------------------------------- */
/* Deactivate                                                                 */
/* -------------------------------------------------------------------------- */

export function useDeactivateAcademicClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      deactivateAcademicClass(id),

    onSuccess: (response, id) => {
      queryClient.invalidateQueries({
        queryKey: academicClassKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: academicClassKeys.detail(id),
      });

      toast.success(
        response.message ||
          "Academic class deactivated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to deactivate academic class.",
      );
    },
  });
}

/* -------------------------------------------------------------------------- */
/* Reactivate                                                                 */
/* -------------------------------------------------------------------------- */

export function useReactivateAcademicClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      reactivateAcademicClass(id),

    onSuccess: (response, id) => {
      queryClient.invalidateQueries({
        queryKey: academicClassKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: academicClassKeys.detail(id),
      });

      toast.success(
        response.message ||
          "Academic class reactivated successfully.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to reactivate academic class.",
      );
    },
  });
}