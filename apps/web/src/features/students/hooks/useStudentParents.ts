import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import {
  createAndLinkParentToStudent,
  getStudentParents,
  linkExistingParentToStudent,
  searchParentsForStudent,
  type CreateParentForStudentInput,
  type LinkExistingParentInput,
} from "../api/studentParents.api";

export const studentParentKeys = {
  all: ["student-parents"] as const,
  student: (studentId: string) =>
    [...studentParentKeys.all, studentId] as const,
  search: (studentId: string, search: string) =>
    [...studentParentKeys.student(studentId), "search", search] as const,
};

export function useStudentParents(studentId: string) {
  return useQuery({
    queryKey: studentParentKeys.student(studentId),
    queryFn: () => getStudentParents(studentId),
    enabled: Boolean(studentId),
    staleTime: 30_000,
  });
}

export function useSearchParentsForStudent(
  studentId: string,
  search: string,
) {
  const normalizedSearch = search.trim();

  return useQuery({
    queryKey: studentParentKeys.search(studentId, normalizedSearch),
    queryFn: () =>
      searchParentsForStudent(studentId, normalizedSearch, 20),
    enabled: Boolean(studentId) && normalizedSearch.length >= 2,
    staleTime: 15_000,
    placeholderData: (previousData) => previousData,
  });
}

function invalidateStudentParentData(
  queryClient: ReturnType<typeof useQueryClient>,
  studentId: string,
) {
  void queryClient.invalidateQueries({
    queryKey: studentParentKeys.student(studentId),
  });
  void queryClient.invalidateQueries({
    queryKey: ["parents"],
  });
  void queryClient.invalidateQueries({
    queryKey: ["students"],
  });
}

export function useLinkExistingParentToStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      studentId,
      input,
    }: {
      studentId: string;
      input: LinkExistingParentInput;
    }) => linkExistingParentToStudent(studentId, input),

    onSuccess: (_result, variables) => {
      invalidateStudentParentData(queryClient, variables.studentId);
      toast.success("Parent linked successfully", {
        description: "The parent has been added to this student's profile.",
      });
    },
    onError: (error) => {
      toast.error("Unable to link parent", {
        description:
          error instanceof Error
            ? error.message
            : "Please review the information and try again.",
      });
    },
  });
}

export function useCreateAndLinkParentToStudent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      studentId,
      input,
    }: {
      studentId: string;
      input: CreateParentForStudentInput;
    }) => createAndLinkParentToStudent(studentId, input),

    onSuccess: (_result, variables) => {
      invalidateStudentParentData(queryClient, variables.studentId);
      toast.success("Parent created and linked", {
        description: "The parent profile and student relationship were saved.",
      });
    },
    onError: (error) => {
      toast.error("Unable to create and link parent", {
        description:
          error instanceof Error
            ? error.message
            : "Please review the information and try again.",
      });
    },
  });
}
