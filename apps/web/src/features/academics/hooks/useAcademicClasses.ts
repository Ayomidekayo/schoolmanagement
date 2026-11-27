import { useQuery } from "@tanstack/react-query";
import { getAcademicClasses } from "../api/academics.api";

export function useAcademicClasses(levelId?: string) {
  return useQuery({
    queryKey: ["academic-classes", levelId],
    queryFn: () => getAcademicClasses(levelId),
    enabled: Boolean(levelId),
  });
}