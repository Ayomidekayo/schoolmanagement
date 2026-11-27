import { useQuery } from "@tanstack/react-query";
import { getTerms } from "../api/academics.api";

export function useTerms(academicSessionId?: string) {
  return useQuery({
    queryKey: ["terms", academicSessionId],
    queryFn: () => getTerms(academicSessionId),
    enabled: Boolean(academicSessionId),
  });
}