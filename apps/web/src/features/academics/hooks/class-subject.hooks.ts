import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createClassSubject,
  deactivateClassSubject,
  getClassSubjectById,
  getClassSubjects,
  lookupTeachers,
  reactivateClassSubject,
  updateClassSubject,
} from "../api/class-subject.api";

import type {
  ClassSubjectListQuery,
  CreateClassSubjectInput,
  UpdateClassSubjectInput,
} from "../types/class-subject.types";

export const classSubjectKeys = {
  all: ["class-subjects"] as const,

  lists: () =>
    [...classSubjectKeys.all, "list"] as const,

  list: (query: ClassSubjectListQuery) =>
    [...classSubjectKeys.lists(), query] as const,

  details: () =>
    [...classSubjectKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...classSubjectKeys.details(), id] as const,

  teachers: (search: string) =>
    [...classSubjectKeys.all, "teachers", search] as const,
};

export function useClassSubjects(
  query: ClassSubjectListQuery = {},
) {
  return useQuery({
    queryKey: classSubjectKeys.list(query),

    queryFn: async () => {
      const response = await getClassSubjects(query);

      return response.data;
    },

    placeholderData: (previousData) => previousData,

    staleTime: 30_000,
  });
}

export function useClassSubjectById(
  id: string,
) {
  return useQuery({
    queryKey: classSubjectKeys.detail(id),

    queryFn: async () => {
      const response =
        await getClassSubjectById(id);

      return response.data;
    },

    enabled: Boolean(id),

    staleTime: 30_000,
  });
}

export function useTeacherLookup(
  search = "",
) {
  return useQuery({
    queryKey: classSubjectKeys.teachers(search),

    queryFn: async () => {
      const response =
        await lookupTeachers(search);

      return response.data;
    },

    staleTime: 30_000,
  });
}
export function useCreateClassSubject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateClassSubjectInput) =>
      createClassSubject(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: classSubjectKeys.all,
      });
    },
  });
}

export function useUpdateClassSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateClassSubjectInput;
    }) =>
      updateClassSubject(id, input),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: classSubjectKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: classSubjectKeys.detail(
          variables.id,
        ),
      });
    },
  });
}

export function useDeactivateClassSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      id: string,
    ) =>
      deactivateClassSubject(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: classSubjectKeys.all,
      });
    },
  });
}

export function useReactivateClassSubject() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: (
      id: string,
    ) =>
      reactivateClassSubject(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: classSubjectKeys.all,
      });
    },
  });
}