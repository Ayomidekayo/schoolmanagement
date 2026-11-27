import { useQuery } from "@tanstack/react-query";
import { getAcademicSessions } from "../api/academics.api";

export function useAcademicSessions() {
  return useQuery({
    queryKey: ["academic-sessions"],
    queryFn: getAcademicSessions,
  });
}