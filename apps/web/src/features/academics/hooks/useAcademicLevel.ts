import { useQuery } from "@tanstack/react-query";
import { getAcademicLevels } from "../api/academics.api";

export function useAcademicLevels() {
  return useQuery({
    queryKey: ["academic-levels"],
    queryFn: getAcademicLevels,
  });
}