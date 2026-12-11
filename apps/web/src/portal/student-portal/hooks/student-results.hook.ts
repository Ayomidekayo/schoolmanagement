import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../features/auth/useAuth";
import { getMyStudentResults } from "../api/student-results.api";


export const studentResultsKeys = {
  all: ["student-portal", "results"] as const,
  account: (schoolId: string, userId: string) =>
    [...studentResultsKeys.all, schoolId, userId] as const,
};

export function useMyStudentResults() {
  const { user, school, isAuthenticated } = useAuth();
  const schoolId = school?.id ?? "";
  const userId = user?.id ?? "";

  return useQuery({
    queryKey: studentResultsKeys.account(schoolId, userId),
    queryFn: getMyStudentResults,
    enabled: Boolean(isAuthenticated && schoolId && userId),
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}