import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createAcademicSection,
  deactivateAcademicSection,
  getAcademicSectionById,
  getAcademicSections,
  reactivateAcademicSection,
  updateAcademicSection,
} from "../api/academic-section.api";

import type {
  AcademicSectionListQuery,
  CreateAcademicSectionInput,
  UpdateAcademicSectionInput,
} from "../types/academic-section.types";


// ============================================================
// QUERY KEYS
// ============================================================

export const academicSectionKeys = {
  all: ["academic-sections"] as const,

  lists: () =>
    [...academicSectionKeys.all, "list"] as const,

  list: (
    query: AcademicSectionListQuery,
  ) =>
    [
      ...academicSectionKeys.lists(),
      query,
    ] as const,

  details: () =>
    [...academicSectionKeys.all, "detail"] as const,

  detail: (id: string) =>
    [
      ...academicSectionKeys.details(),
      id,
    ] as const,
};


// ============================================================
// LIST
// ============================================================

export function useAcademicSections(
  query: AcademicSectionListQuery = {},
) {
  return useQuery({
    queryKey: academicSectionKeys.list(query),

    queryFn: async () => {
      const response =
        await getAcademicSections(query);

      return response.data;
    },

    placeholderData: (
      previousData,
    ) => previousData,
  });
}


// ============================================================
// DETAIL
// ============================================================

export function useAcademicSectionById(
  id: string,
) {
  return useQuery({
    queryKey:
      academicSectionKeys.detail(id),

    queryFn: async () => {
      const response =
        await getAcademicSectionById(id);

      return response.data;
    },

    enabled: Boolean(id),
  });
}


// ============================================================
// CREATE
// ============================================================

export function useCreateAcademicSection() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      input: CreateAcademicSectionInput,
    ) =>
      createAcademicSection(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey:
          academicSectionKeys.all,
      });
    },
  });
}


// ============================================================
// UPDATE
// ============================================================

export function useUpdateAcademicSection() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateAcademicSectionInput;
    }) =>
      updateAcademicSection(
        id,
        input,
      ),

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey:
          academicSectionKeys.all,
      });

      await queryClient.invalidateQueries({
        queryKey:
          academicSectionKeys.detail(
            variables.id,
          ),
      });
    },
  });
}


// ============================================================
// DEACTIVATE
// ============================================================

export function useDeactivateAcademicSection() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      id: string,
    ) =>
      deactivateAcademicSection(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey:
          academicSectionKeys.all,
      });
    },
  });
}


// ============================================================
// REACTIVATE
// ============================================================

export function useReactivateAcademicSection() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      id: string,
    ) =>
      reactivateAcademicSection(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey:
          academicSectionKeys.all,
      });
    },
  });
}