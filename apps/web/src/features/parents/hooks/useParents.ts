import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  activateParent,
  createParent,
  deactivateParent,
  getParent,
  getParents,
  linkParentToStudent,
  unlinkParentFromStudent,
  updateParent,
  type CreateParentInput,
  type LinkParentToStudentInput,
  type UpdateParentInput,
} from "../api/parents.api";

export const parentKeys = {
  all: ["parents"] as const,

  lists: () =>
    [...parentKeys.all, "list"] as const,

  list: (includeInactive: boolean) =>
    [
      ...parentKeys.lists(),
      { includeInactive },
    ] as const,

  details: () =>
    [...parentKeys.all, "detail"] as const,

  detail: (parentId: string) =>
    [...parentKeys.details(), parentId] as const,
};

/**
 * Get all parents.
 */
export function useParents(
  includeInactive = false,
) {
  return useQuery({
    queryKey: parentKeys.list(includeInactive),
    queryFn: () =>
      getParents(includeInactive),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Get one parent.
 */
export function useParent(
  parentId: string,
) {
  return useQuery({
    queryKey: parentKeys.detail(parentId),
    queryFn: () => getParent(parentId),
    enabled: Boolean(parentId),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Create parent.
 */
export function useCreateParent() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      input: CreateParentInput,
    ) => createParent(input),

    onSuccess: (parent) => {
      queryClient.invalidateQueries({
        queryKey: parentKeys.lists(),
      });

      queryClient.setQueryData(
        parentKeys.detail(parent.id),
        parent,
      );

      toast.success(
        "Parent created successfully.",
      );
    },

    onError: (error) => {
      console.error(
        "Create parent error:",
        error,
      );

      toast.error(
        "Failed to create parent.",
        {
          description:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      );
    },
  });
}

/**
 * Update parent.
 */
export function useUpdateParent() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: ({
      parentId,
      input,
    }: {
      parentId: string;
      input: UpdateParentInput;
    }) =>
      updateParent(parentId, input),

    onSuccess: (
      parent,
    ) => {
      queryClient.invalidateQueries({
        queryKey: parentKeys.lists(),
      });

      queryClient.setQueryData(
        parentKeys.detail(parent.id),
        parent,
      );

      toast.success(
        "Parent updated successfully.",
      );
    },

    onError: (error) => {
      console.error(
        "Update parent error:",
        error,
      );

      toast.error(
        "Failed to update parent.",
        {
          description:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      );
    },
  });
}

/**
 * Deactivate parent.
 */
export function useDeactivateParent() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      parentId: string,
    ) =>
      deactivateParent(parentId),

    onSuccess: (parent) => {
      queryClient.invalidateQueries({
        queryKey: parentKeys.lists(),
      });

      queryClient.setQueryData(
        parentKeys.detail(parent.id),
        parent,
      );

      toast.success(
        "Parent deactivated successfully.",
      );
    },

    onError: (error) => {
      console.error(
        "Deactivate parent error:",
        error,
      );

      toast.error(
        "Failed to deactivate parent.",
        {
          description:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      );
    },
  });
}

/**
 * Activate parent.
 */
export function useActivateParent() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      parentId: string,
    ) =>
      activateParent(parentId),

    onSuccess: (parent) => {
      queryClient.invalidateQueries({
        queryKey: parentKeys.lists(),
      });

      queryClient.setQueryData(
        parentKeys.detail(parent.id),
        parent,
      );

      toast.success(
        "Parent activated successfully.",
      );
    },

    onError: (error) => {
      console.error(
        "Activate parent error:",
        error,
      );

      toast.error(
        "Failed to activate parent.",
        {
          description:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      );
    },
  });
}

/**
 * Link parent to student.
 */
export function useLinkParentToStudent() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: ({
      parentId,
      input,
    }: {
      parentId: string;
      input: LinkParentToStudentInput;
    }) =>
      linkParentToStudent(
        parentId,
        input,
      ),

    onSuccess: (
      _relationship,
      variables,
    ) => {
      queryClient.invalidateQueries({
        queryKey: parentKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: parentKeys.detail(
          variables.parentId,
        ),
      });

      toast.success(
        "Student linked successfully.",
      );
    },

    onError: (error) => {
      console.error(
        "Link student error:",
        error,
      );

      toast.error(
        "Failed to link student.",
        {
          description:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      );
    },
  });
}

/**
 * Unlink parent from student.
 */
export function useUnlinkParentFromStudent() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: ({
      parentId,
      studentId,
    }: {
      parentId: string;
      studentId: string;
    }) =>
      unlinkParentFromStudent(
        parentId,
        studentId,
      ),

    onSuccess: (
      _,
      variables,
    ) => {
      queryClient.invalidateQueries({
        queryKey: parentKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: parentKeys.detail(
          variables.parentId,
        ),
      });

      toast.success(
        "Student unlinked successfully.",
      );
    },

    onError: (error) => {
      console.error(
        "Unlink student error:",
        error,
      );

      toast.error(
        "Failed to unlink student.",
        {
          description:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      );
    },
  });
}