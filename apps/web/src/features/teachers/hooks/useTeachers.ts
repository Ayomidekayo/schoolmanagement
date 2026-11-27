// src/features/teachers/hooks/teacher.hooks.ts

import {
  useQuery,
} from "@tanstack/react-query";



import type {
  TeacherListQuery,
} from "../types/teacher.types";
import { getTeacherById, getTeachers } from "../api/teachers.api";

export const teacherKeys = {
  all: ["teachers"] as const,

  lists: () =>
    [...teacherKeys.all, "list"] as const,

  list: (query: TeacherListQuery) =>
    [...teacherKeys.lists(), query] as const,

  details: () =>
    [...teacherKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...teacherKeys.details(), id] as const,
};

export function useTeachers(
  query: TeacherListQuery = {},
) {
  return useQuery({
    queryKey: teacherKeys.list(query),

    queryFn: async () => {
      const response = await getTeachers(query);

      return response.data;
    },

    placeholderData: (previousData) =>
      previousData,
  });
}

export function useTeacherById(
  id: string,
) {
  return useQuery({
    queryKey: teacherKeys.detail(id),

    queryFn: async () => {
      const response =
        await getTeacherById(id);

      return response.data;
    },

    enabled: Boolean(id),
  });
}