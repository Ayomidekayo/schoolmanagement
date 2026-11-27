import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createSchoolProgram,
  deactivateSchoolProgram,
  getSchoolProgramById,
  getSchoolPrograms,
  replaceSchoolProgramClasses,
  updateSchoolProgram,
} from "../api/program.api";

import type {
  CreateProgramInput,
  ProgramListQuery,
  UpdateProgramInput,
} from "../api/program.api";

export const schoolProgramKeys = {
  all: ["school-programs"] as const,
  lists: () => [...schoolProgramKeys.all, "list"] as const,
  list: (query: ProgramListQuery) =>
    [...schoolProgramKeys.lists(), query] as const,
  details: () => [...schoolProgramKeys.all, "detail"] as const,
  detail: (id: string) => [...schoolProgramKeys.details(), id] as const,
};

export function useSchoolPrograms(query: ProgramListQuery = {}) {
  return useQuery({
    queryKey: schoolProgramKeys.list(query),
    queryFn: () => getSchoolPrograms(query),
    staleTime: 30_000,
  });
}

export function useSchoolProgram(id?: string) {
  return useQuery({
    queryKey: schoolProgramKeys.detail(id ?? ""),
    queryFn: () => getSchoolProgramById(id!),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}

export function useCreateSchoolProgram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProgramInput) => createSchoolProgram(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: schoolProgramKeys.all });
    },
  });
}

export function useUpdateSchoolProgram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateProgramInput }) =>
      updateSchoolProgram(id, input),
    onSuccess: async (program) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: schoolProgramKeys.all }),
        queryClient.invalidateQueries({ queryKey: schoolProgramKeys.detail(program.id) }),
      ]);
    },
  });
}

export function useReplaceSchoolProgramClasses() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, classIds }: { id: string; classIds: string[] }) =>
      replaceSchoolProgramClasses(id, classIds),
    onSuccess: async (_mappings, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: schoolProgramKeys.all }),
        queryClient.invalidateQueries({ queryKey: schoolProgramKeys.detail(variables.id) }),
        // Class-scoped department pickers use this key family.
        queryClient.invalidateQueries({ queryKey: ["academic-placement", "programs"] }),
      ]);
    },
  });
}

export function useDeactivateSchoolProgram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deactivateSchoolProgram(id),
    onSuccess: async (program) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: schoolProgramKeys.all }),
        queryClient.invalidateQueries({ queryKey: schoolProgramKeys.detail(program.id) }),
        queryClient.invalidateQueries({ queryKey: ["academic-placement", "programs"] }),
      ]);
    },
  });
}
