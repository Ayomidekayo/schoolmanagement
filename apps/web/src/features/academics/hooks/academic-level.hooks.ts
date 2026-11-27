import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { toast } from 'sonner'

import {
  createAcademicLevel,
  deactivateAcademicLevel,
  getAcademicLevelById,
  getAcademicLevels,
  reactivateAcademicLevel,
  updateAcademicLevel,
} from '../api/academic-level.api'

import type {
  AcademicLevelListData,
  AcademicLevelListQuery,
  CreateAcademicLevelInput,
  UpdateAcademicLevelInput,
} from '../types/academic-level.types'

export const academicLevelKeys = {
  all: ['academic-levels'] as const,

  lists: () =>
    [...academicLevelKeys.all, 'list'] as const,

  list: (query: AcademicLevelListQuery) =>
    [...academicLevelKeys.lists(), query] as const,

  details: () =>
    [...academicLevelKeys.all, 'detail'] as const,

  detail: (id: string) =>
    [...academicLevelKeys.details(), id] as const,
}

/* -------------------------------------------------------------------------- */
/* Queries                                                                     */
/* -------------------------------------------------------------------------- */

export function useAcademicLevels(
  query: AcademicLevelListQuery = {},
) {
  return useQuery({
    queryKey: academicLevelKeys.list(query),

    queryFn: async (): Promise<AcademicLevelListData> => {
      const response = await getAcademicLevels(query)

      // Backend currently returns an array.
      if (Array.isArray(response.data)) {
        const levels = response.data

        return {
          items: levels,
          pagination: {
            page: 1,
            limit: levels.length || 1,
            total: levels.length,
            totalPages: 1,
          },
        }
      }

      // Supports a paginated backend response as well.
      return response.data
    },

    placeholderData: (previousData) => previousData,
  })
}

export function useAcademicLevelById(
  id: string,
) {
  return useQuery({
    queryKey: academicLevelKeys.detail(id),

    queryFn: async () => {
      const response = await getAcademicLevelById(id)

      return response.data
    },

    enabled: Boolean(id),
  })
}

/* -------------------------------------------------------------------------- */
/* Create                                                                      */
/* -------------------------------------------------------------------------- */

export function useCreateAcademicLevel() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (
      input: CreateAcademicLevelInput,
    ) => createAcademicLevel(input),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: academicLevelKeys.all,
      })

      toast.success(
        response.message ||
          'Academic level created successfully.',
      )
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to create academic level.',
      )
    },
  })
}

/* -------------------------------------------------------------------------- */
/* Update                                                                      */
/* -------------------------------------------------------------------------- */

export function useUpdateAcademicLevel() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateAcademicLevelInput
    }) => updateAcademicLevel(id, input),

    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: academicLevelKeys.all,
      })

      queryClient.invalidateQueries({
        queryKey: academicLevelKeys.detail(
          variables.id,
        ),
      })

      toast.success(
        response.message ||
          'Academic level updated successfully.',
      )
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update academic level.',
      )
    },
  })
}

/* -------------------------------------------------------------------------- */
/* Deactivate                                                                  */
/* -------------------------------------------------------------------------- */

export function useDeactivateAcademicLevel() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      deactivateAcademicLevel(id),

    onSuccess: (response, id) => {
      queryClient.invalidateQueries({
        queryKey: academicLevelKeys.all,
      })

      queryClient.invalidateQueries({
        queryKey: academicLevelKeys.detail(id),
      })

      toast.success(
        response.message ||
          'Academic level deactivated successfully.',
      )
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to deactivate academic level.',
      )
    },
  })
}

/* -------------------------------------------------------------------------- */
/* Reactivate                                                                  */
/* -------------------------------------------------------------------------- */

export function useReactivateAcademicLevel() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) =>
      reactivateAcademicLevel(id),

    onSuccess: (response, id) => {
      queryClient.invalidateQueries({
        queryKey: academicLevelKeys.all,
      })

      queryClient.invalidateQueries({
        queryKey: academicLevelKeys.detail(id),
      })

      toast.success(
        response.message ||
          'Academic level reactivated successfully.',
      )
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to reactivate academic level.',
      )
    },
  })
}