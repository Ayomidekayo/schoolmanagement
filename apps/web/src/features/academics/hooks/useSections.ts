import { useQuery } from "@tanstack/react-query";
import { getSections } from "../api/academics.api";

export function useSections(classId?: string) {
  return useQuery({
    queryKey: ["sections", classId],
    queryFn: () => getSections(classId),
    enabled: Boolean(classId),
  });
}