import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { getClassTodayAttendance, getTodayAttendanceSections, openClassTodayAttendanceSection, openTodayAttendanceSection } from "../api/attendance.today.api.additions";




export function useClassTodayAttendance(classId: string) {
  return useQuery({
    queryKey: todayAttendanceKeys.class(classId),

    queryFn: async () => {
      const response = await getClassTodayAttendance(classId);
      return response.data;
    },

    enabled: Boolean(classId),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export const todayAttendanceKeys = {
  all: ["attendance", "today"] as const,

  sections: () =>
    [...todayAttendanceKeys.all, "sections"] as const,

  class: (classId: string) =>
    [...todayAttendanceKeys.all, "class", classId] as const,
};



export function useTodayAttendanceSections() {
  return useQuery({
    queryKey: todayAttendanceKeys.sections(),
    queryFn: async () => {
      const response = await getTodayAttendanceSections();
      return response.data;
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

export function useOpenTodayAttendanceSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sectionId: string) =>
      openTodayAttendanceSection(sectionId),
    onSuccess: async (response) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: todayAttendanceKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: ["attendance", "sessions"],
        }),
      ]);

      toast.success(
        response.message || "Today's attendance register is ready.",
      );
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to open today's attendance register.",
      );
    },
  });
}

type OpenClassTodayAttendanceInput = {
  classId: string;
  sectionId?: string | null;
};
export function useOpenClassTodayAttendanceSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      classId,
      sectionId,
    }: OpenClassTodayAttendanceInput) =>
      openClassTodayAttendanceSection(classId, sectionId),

    onSuccess: async (response, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: todayAttendanceKeys.class(variables.classId),
        }),

        queryClient.invalidateQueries({
          queryKey: todayAttendanceKeys.sections(),
        }),

        queryClient.invalidateQueries({
          queryKey: ["attendance", "sessions"],
        }),
      ]);

      toast.success(
        response.message ||
          "Today's attendance register is ready.",
      );
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to open today's attendance register.",
      );
    },
  });
}